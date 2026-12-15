using FluentValidation.TestHelper;
using Morsys.Api.Features.Orders.CreateOrder;
using Morsys.Api.Infrastructure.Persistence.Entities;

namespace Morsys.Tests.Unit.Features.Orders;

public class CreateOrderValidatorTests
{
    private readonly CreateOrderValidator _validator = new();

    [Fact]
    public void Valid_request_passes_validation()
    {
        var request = new CreateOrderRequest(
            ProductName: "Widget Alpha",
            Quantity: 10,
            Priority: OrderPriority.Medium,
            LotNumber: "LOT-001",
            Vendor: "Acme Supplies",
            WeightKg: 12.5m,
            CustomerName: "Cliente Demo VIP");

        var result = _validator.TestValidate(request);

        result.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void Empty_product_name_fails()
    {
        var request = new CreateOrderRequest(ProductName: "", Quantity: 1);

        var result = _validator.TestValidate(request);

        result.ShouldHaveValidationErrorFor(x => x.ProductName);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Non_positive_quantity_fails(int quantity)
    {
        var request = new CreateOrderRequest(ProductName: "Widget", Quantity: quantity);

        var result = _validator.TestValidate(request);

        result.ShouldHaveValidationErrorFor(x => x.Quantity);
    }

    [Fact]
    public void Non_positive_weight_fails_when_provided()
    {
        var request = new CreateOrderRequest(
            ProductName: "Widget",
            Quantity: 1,
            WeightKg: 0m);

        var result = _validator.TestValidate(request);

        result.ShouldHaveValidationErrorFor(x => x.WeightKg);
    }

    [Fact]
    public void Null_weight_is_allowed()
    {
        var request = new CreateOrderRequest(
            ProductName: "Widget",
            Quantity: 1,
            WeightKg: null);

        var result = _validator.TestValidate(request);

        result.ShouldNotHaveValidationErrorFor(x => x.WeightKg);
    }
}
