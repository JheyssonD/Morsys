# MORSYS Architecture Overview

MORSYS departs from the traditional N-Layer architecture to embrace **Vertical Slice Architecture**. 

### Why VSA?
In manufacturing systems, "Create Order" and "Receive Order" have very different scaling and complexity needs. By using Slices, we can evolve the "Receive" logic without risking regressions in "Get History".

### Data Flow
1. **API:** Minimal API receives the request.
2. **Validation:** FluentValidation checks types and basic constraints.
3. **Handler:** Orchestrates domain logic, database transactions, and event logging.
4. **Persistence:** EF Core with SQL Server.

### Event Tracking
Every state change triggers an `OrderEvent` entry. This ensures a 100% auditable trail of who, when, and where an order was processed.