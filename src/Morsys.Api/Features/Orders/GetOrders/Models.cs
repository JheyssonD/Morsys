namespace Morsys.Api.Features.Orders.GetOrders;

public record GetOrdersRequest(int Skip = 0, int Take = 10);
public record GetOrdersResponse(Guid Id, string OrderNumber, string ProductName, int Quantity, string Status, DateTime CreatedAt);
public record PaginatedList<T>(IEnumerable<T> Data, int Total);
