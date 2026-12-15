using FluentValidation.TestHelper;
using Morsys.Api.Features.Orders.ReceiveOrder;

namespace Morsys.Tests.Unit.Features.Orders;

public class ReceiveOrderValidatorTests
{
    private readonly ReceiveOrderValidator _validator = new();

    [Fact]
    public void Valid_location_code_passes()
    {
        var request = new ReceiveOrderRequest("A1");

        var result = _validator.TestValidate(request);

        result.ShouldNotHaveAnyValidationErrors();
    }

    [Theory]
    [InlineData("")]
    [InlineData(null)]
    public void Empty_or_null_location_code_fails(string? locationCode)
    {
        var request = new ReceiveOrderRequest(locationCode!);

        var result = _validator.TestValidate(request);

        result.ShouldHaveValidationErrorFor(x => x.LocationCode);
    }
}
