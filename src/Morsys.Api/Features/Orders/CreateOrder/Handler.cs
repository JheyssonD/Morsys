using Morsys.Api.Infrastructure.Persistence;
using Morsys.Api.Infrastructure.Persistence.Entities;
using FluentValidation;

namespace Morsys.Api.Features.Orders.CreateOrder;

public class CreateOrderValidator : AbstractValidator<CreateOrderRequest>
{
    public CreateOrderValidator()
    {
        RuleFor(x => x.ProductName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Quantity).GreaterThan(0);
        RuleFor(x => x.WeightKg).GreaterThan(0).When(x => x.WeightKg.HasValue);
        RuleFor(x => x.LotNumber).MaximumLength(50);
        RuleFor(x => x.Vendor).MaximumLength(100);
        RuleFor(x => x.CustomerName).MaximumLength(100);
    }
}

public class CreateOrderHandler(MorsysDbContext context, IHttpContextAccessor httpContextAccessor)
{
    public async Task<CreateOrderResponse> HandleAsync(CreateOrderRequest request, CancellationToken cancellationToken)
    {
        var actor = httpContextAccessor.HttpContext?.User?.Identity?.Name ?? "System";

        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

        var order = new Order
        {
            Id = Guid.NewGuid(),
            OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..4].ToUpper()}",
            Status = OrderStatus.Created,
            ProductName = request.ProductName,
            Quantity = request.Quantity,
            Priority = request.Priority,
            LotNumber = request.LotNumber,
            Vendor = request.Vendor,
            WeightKg = request.WeightKg,
            CustomerName = request.CustomerName,
            EstimatedDeliveryDate = request.EstimatedDeliveryDate,
            CreatedAt = DateTime.UtcNow
        };

        context.Orders.Add(order);

        context.OrderEvents.Add(new OrderEvent
        {
            OrderId = order.Id,
            EventType = "Created",
            Description = $"Manual order created for {request.CustomerName ?? "Generic Customer"}.",
            OccurredAt = DateTime.UtcNow,
            Metadata = "{ \"source\": \"api\", \"mode\": \"manual\" }",
            Actor = actor
        });

        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new CreateOrderResponse(order.Id);
    }
}
