# Pinecone Index Schema Design

## Overview
This document outlines the complete schema design for the Pinecone vector database used in the Issue Management System. The schema is optimized for storing and querying issue reports with semantic similarity search capabilities.

## Index Configuration

### Basic Settings
- **Index Name**: `reportai2`
- **Namespace**: `mvp` (for MVP phase, can be expanded later)
- **Dimension**: `1536`
- **Metric**: `cosine`
- **Pod Type**: `p1.x1`

### Dimension Selection (1536)
**Rationale**: 
- Compatible with OpenAI's `text-embedding-ada-002` model
- Provides excellent semantic understanding for issue descriptions
- Balanced between performance and accuracy
- Industry standard for text embedding applications

**Alternative Options**:
- `768` - Smaller, faster, less accurate (good for simple text)
- `3072` - Larger, more accurate, slower (overkill for most use cases)

### Metric Selection (cosine)
**Rationale**:
- **Cosine Similarity**: Measures angle between vectors, better for semantic similarity
- **Dot Product**: Measures magnitude and direction, can be biased by vector length
- Cosine is more robust for text embeddings where magnitude varies
- Industry standard for semantic search applications

### Pod Type Selection (p1.x1)
**Rationale**:
- **p1.x1**: Starter pod, 1GB RAM, suitable for MVP and development
- **Cost**: ~$0.096/hour (~$70/month)
- **Performance**: Up to 100 queries/second, suitable for initial testing
- **Scalability**: Can be upgraded to p1.x2, p1.x4, or p2.x1 as needed

**Upgrade Path**:
- `p1.x2`: 2GB RAM, ~$0.192/hour (~$140/month)
- `p1.x4`: 4GB RAM, ~$0.384/hour (~$280/month)
- `p2.x1`: 8GB RAM, ~$0.768/hour (~$560/month)

## Metadata Schema

### Core Fields (Indexed for Filtering)

#### 1. reportId
- **Type**: String
- **Format**: UUID or custom format (e.g., `REP-2024-001`)
- **Purpose**: Unique identifier for each report
- **Indexed**: Yes (for fast lookups)
- **Example**: `"REP-2024-001"`

#### 2. author
- **Type**: String
- **Max Length**: 100 characters
- **Purpose**: Who created the report
- **Indexed**: Yes (for filtering by author)
- **Example**: `"John Doe"`

#### 3. severity
- **Type**: String
- **Values**: `["low", "medium", "high", "critical"]`
- **Purpose**: Issue priority level
- **Indexed**: Yes (for severity-based filtering)
- **Example**: `"high"`

#### 4. createdAt
- **Type**: ISO 8601 Date String
- **Format**: `YYYY-MM-DDTHH:mm:ss.sssZ`
- **Purpose**: When the report was created
- **Indexed**: Yes (for date-based filtering)
- **Example**: `"2024-01-15T10:30:00.000Z"`

#### 5. tags
- **Type**: Array of Strings
- **Max Items**: 10
- **Max Length per Tag**: 30 characters
- **Purpose**: Categorization and search keywords
- **Indexed**: Yes (for tag-based filtering)
- **Example**: `["bug", "frontend", "react", "ui"]`

#### 6. status
- **Type**: String
- **Values**: `["pending", "in-progress", "resolved", "closed"]`
- **Purpose**: Current status of the issue
- **Indexed**: Yes (for status-based filtering)
- **Example**: `"in-progress"`

### Extended Fields (Not Indexed, for Display)

#### 7. title
- **Type**: String
- **Max Length**: 200 characters
- **Purpose**: Brief description of the issue
- **Indexed**: No (stored for display)
- **Example**: `"Login button not responding"`

#### 8. description
- **Type**: String
- **Max Length**: 2000 characters
- **Purpose**: Detailed description of the issue
- **Indexed**: No (stored for display)
- **Example**: `"When users click the login button..."`

#### 9. category
- **Type**: String
- **Max Length**: 50 characters
- **Purpose**: Issue category (bug, feature, enhancement)
- **Indexed**: No (stored for display)
- **Example**: `"bug"`

#### 10. environment
- **Type**: String
- **Max Length**: 100 characters
- **Purpose**: Where the issue occurs
- **Indexed**: No (stored for display)
- **Example**: `"production"`

#### 11. steps
- **Type**: String
- **Max Length**: 1000 characters
- **Purpose**: Steps to reproduce the issue
- **Indexed**: No (stored for display)
- **Example**: `"1. Open the app\n2. Click login..."`

#### 12. expectedBehavior
- **Type**: String
- **Max Length**: 500 characters
- **Purpose**: What should happen
- **Indexed**: No (stored for display)
- **Example**: `"User should be logged in"`

#### 13. actualBehavior
- **Type**: String
- **Max Length**: 500 characters
- **Purpose**: What actually happens
- **Indexed**: No (stored for display)
- **Example**: `"Nothing happens when clicked"`

#### 14. priority
- **Type**: Number
- **Range**: 1-5
- **Purpose**: Business priority (1=lowest, 5=highest)
- **Indexed**: No (stored for display)
- **Example**: `3`

#### 15. assignedTo
- **Type**: String
- **Max Length**: 100 characters
- **Purpose**: Who is assigned to fix the issue
- **Indexed**: No (stored for display)
- **Example**: `"Frontend Team"`

#### 16. dueDate
- **Type**: ISO 8601 Date String
- **Purpose**: When the issue should be resolved
- **Indexed**: No (stored for display)
- **Example**: `"2024-01-20T17:00:00.000Z"`

#### 17. updatedAt
- **Type**: ISO 8601 Date String
- **Purpose**: Last modification timestamp
- **Indexed**: No (stored for display)
- **Example**: `"2024-01-16T14:22:00.000Z"`

## Vector Generation Strategy

### Text Processing Pipeline
1. **Input**: Issue report text (title + description + steps)
2. **Preprocessing**: Clean, normalize, remove special characters
3. **Embedding**: Generate 1536-dimensional vector using OpenAI API
4. **Storage**: Store vector + metadata in Pinecone

### Example Vector Generation
```javascript
// Input text
const issueText = `
  Title: Login button not responding
  Description: When users click the login button, nothing happens
  Steps: 1. Open app 2. Click login button
`;

// Generate embedding (1536 dimensions)
const vector = await openai.embeddings.create({
  model: "text-embedding-ada-002",
  input: issueText
});

// Store in Pinecone
await pinecone.upsert([{
  id: "REP-001",
  values: vector.data[0].embedding,
  metadata: { /* metadata fields */ }
}]);
```

## Query Patterns

### 1. Semantic Search
```javascript
// Find similar issues
const results = await pinecone.query({
  vector: queryVector,
  topK: 10,
  filter: { status: "resolved" },
  namespace: "mvp"
});
```

### 2. Metadata Filtering
```javascript
// Filter by multiple criteria
const filter = {
  severity: "high",
  status: "pending",
  author: "John Doe",
  tags: ["bug", "frontend"]
};
```

### 3. Date Range Queries
```javascript
// Filter by date range
const filter = {
  createdAt: {
    $gte: "2024-01-01T00:00:00.000Z",
    $lte: "2024-01-31T23:59:59.999Z"
  }
};
```

## Performance Considerations

### Index Optimization
- **Metadata Indexing**: Only essential fields are indexed for filtering
- **Vector Compression**: Pinecone automatically optimizes vector storage
- **Query Caching**: Frequently used queries are cached

### Scaling Strategy
1. **MVP Phase**: p1.x1 pod, single namespace
2. **Growth Phase**: Upgrade to p1.x2 or p1.x4
3. **Production Phase**: Consider multiple namespaces for different teams/projects
4. **Enterprise Phase**: Multiple indexes for different data types

### Monitoring Metrics
- **Query Latency**: Target <100ms for simple queries
- **Throughput**: Monitor queries per second
- **Storage**: Track vector count and metadata size
- **Cost**: Monitor pod usage and billing

## Security and Access Control

### API Key Management
- Store API keys in environment variables
- Rotate keys regularly
- Use least-privilege access

### Data Privacy
- No sensitive information in metadata
- Encrypt data in transit
- Regular security audits

## Migration and Versioning

### Schema Evolution
- Add new metadata fields as needed
- Maintain backward compatibility
- Version control for schema changes

### Data Migration
- Export existing data before schema changes
- Validate data integrity after migration
- Rollback plan for failed migrations

## Testing and Validation

### Unit Tests
- Test vector generation
- Test metadata validation
- Test query performance

### Integration Tests
- End-to-end Pinecone operations
- Performance benchmarks
- Error handling scenarios

### Load Testing
- Simulate production load
- Measure response times
- Identify bottlenecks

## Conclusion

This schema design provides a robust foundation for the Issue Management System's vector database needs. The design balances performance, cost, and functionality while maintaining flexibility for future enhancements.

**Key Benefits**:
- Fast semantic search for similar issues
- Efficient metadata filtering
- Scalable architecture
- Cost-effective for MVP phase
- Easy to upgrade as needs grow
