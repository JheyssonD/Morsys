namespace Morsys.Api.Features.Orders.CreateOrder;

public record CreateOrderRequest(string ProductName, int Quantity);
public record CreateOrderResponse(Guid Id);
