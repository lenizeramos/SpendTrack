// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

using MongoDB.Bson;
using MongoDB.Driver;
using SpendTrack.Api.Data;
using SpendTrack.Api.Entities;
using SpendTrack.Api.DTOs;

namespace SpendTrack.Api.Repositories
{
    public class TransactionRepository : ITransactionRepository
    {
        private readonly IMongoCollection<Transaction> _transactions;

        public TransactionRepository(MongoDbContext context)
        {
            _transactions = context.Transactions;
        }

        public async Task<Transaction> AddAsync(Transaction transaction)
        {
            await _transactions.InsertOneAsync(transaction);
            return transaction;
        }

        public async Task AddManyAsync(IEnumerable<Transaction> transactions)
        {
            var transactionList = transactions.ToList();

            if (transactionList.Count == 0)
                return;

            await _transactions.InsertManyAsync(transactionList);
        }

        public async Task<PagedResult<Transaction>> GetAllAsync(TransactionQueryParameters query)
        {
            var filterBuilder = Builders<Transaction>.Filter;
            var filter = filterBuilder.Empty;

            if (!string.IsNullOrWhiteSpace(query.Search))
            {
                var search = query.Search.Trim();
                filter &= filterBuilder.Regex(
                    t => t.Description,
                    new BsonRegularExpression(search, "i"));
            }

            var sortBuilder = Builders<Transaction>.Sort;
            var sort = query.SortBy.ToLowerInvariant() switch
            {
                "description" => query.SortDir.Equals("asc", StringComparison.OrdinalIgnoreCase)
                    ? sortBuilder.Ascending(t => t.Description)
                    : sortBuilder.Descending(t => t.Description),
                "amount" => query.SortDir.Equals("asc", StringComparison.OrdinalIgnoreCase)
                    ? sortBuilder.Ascending(t => t.Amount)
                    : sortBuilder.Descending(t => t.Amount),
                _ => query.SortDir.Equals("asc", StringComparison.OrdinalIgnoreCase)
                    ? sortBuilder.Ascending(t => t.Date)
                    : sortBuilder.Descending(t => t.Date),
            };

            var totalCount = await _transactions.CountDocumentsAsync(filter);

            var items = await _transactions
                .Find(filter)
                .Sort(sort)
                .Skip((query.Page - 1) * query.PageSize)
                .Limit(query.PageSize)
                .ToListAsync();

            return new PagedResult<Transaction>
            {
                Items = items,
                TotalCount = (int)totalCount,
                Page = query.Page,
                PageSize = query.PageSize,
            };
        }


        public async Task<HashSet<string>> GetExistingSourceRowHashesAsync(
            IEnumerable<string> hashes)
        {
            var hashList = hashes
                .Where(h => !string.IsNullOrWhiteSpace(h))
                .Distinct()
                .ToList();

            if (hashList.Count == 0)
                return new HashSet<string>();

            var filter = Builders<Transaction>.Filter
                .In(t => t.SourceRowHash, hashList);

            var existingHashes = await _transactions
                .Find(filter)
                .Project(t => t.SourceRowHash)
                .ToListAsync();

            return existingHashes
                .Where(h => h != null)
                .Select(h => h!)
                .ToHashSet();
        }

        public async Task<Transaction?> GetByIdAsync(string id)
        {
            if (!ObjectId.TryParse(id, out _))
                return null;

            return await _transactions
                .Find(t => t.Id == id)
                .FirstOrDefaultAsync();
        }

        public async Task<Transaction?> UpdateAsync(string id, Transaction transaction)
        {
            if (!ObjectId.TryParse(id, out _))
                return null;

            var result = await _transactions.ReplaceOneAsync(
                t => t.Id == id,
                transaction);

            if (result.MatchedCount == 0)
                return null;

            return transaction;
        }

        public async Task<bool> DeleteAsync(string id)
        {
            if (!ObjectId.TryParse(id, out _))
                return false;

            var result = await _transactions.DeleteOneAsync(t => t.Id == id);

            return result.DeletedCount > 0;
        }

        public async Task<List<Transaction>> GetByDateRangeAsync(DateTime from, DateTime to)
        {
            var filter = Builders<Transaction>.Filter.Gte(t => t.Date, from)
                & Builders<Transaction>.Filter.Lt(t => t.Date, to);

            return await _transactions
                .Find(filter)
                .ToListAsync();
        }
    }
}