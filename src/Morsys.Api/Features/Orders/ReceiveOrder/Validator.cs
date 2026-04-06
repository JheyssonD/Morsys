using FluentValidation;

namespace Morsys.Api.Features.Orders.ReceiveOrder;

public class ReceiveOrderValidator : AbstractValidator<ReceiveOrderRequest>
{
    public ReceiveOrderValidator()
    {
        RuleFor(x => x.LocationCode).NotEmpty().WithMessage("LocationCode is required.");
    }
}
