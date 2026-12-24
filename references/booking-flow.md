# Booking Flow (v1)

1. User teleports to an apartment location
2. ApartmentPanel opens automatically
3. Panel fetches apartment details + current availability
4. User selects check-in / check-out + number of guests
5. Frontend calls POST /api/bookings
6. Backend:
   - Validates dates
   - Checks for overlapping confirmed/pending bookings
   - Creates Booking with status "pending"
   - Returns the new booking
7. Panel shows success state
8. (Future) Send confirmation email

## Status Values
- pending
- confirmed
- cancelled

## Rules
- Never allow overlapping confirmed bookings for the same apartment
- Always store totalPrice at time of booking
- Keep guest data minimal in v1 (name + email)
