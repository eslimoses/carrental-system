# Loyalty Discount Implementation Guide

## Overview
The CarRental System now includes a **Loyalty Discount Program** that rewards customers for their previous bookings. Combined with early booking discounts, customers can save up to 15% on their rental costs.

## Discount Tiers

### Loyalty Discounts (Based on Completed Bookings)
- **Silver Member** (1-2 completed bookings): **5% off**
- **Gold Member** (3-4 completed bookings): **10% off**
- **VIP Member** (5+ completed bookings): **15% off**

### Early Booking Discounts (Based on Advance Booking)
- **7+ days in advance**: **5% off**
- **14+ days in advance**: **10% off**
- **30+ days in advance**: **15% off**

### Combined Discount
The system applies the **higher of the two discounts** (loyalty or early booking), not both combined.

## Backend Implementation

### 1. BookingService.java Updates

#### New Constants
```java
// Loyalty discount rates (based on previous completed bookings)
private static final BigDecimal LOYALTY_DISCOUNT_1_2 = new BigDecimal("0.05");   // 5% off for 1-2 bookings
private static final BigDecimal LOYALTY_DISCOUNT_3_4 = new BigDecimal("0.10");   // 10% off for 3-4 bookings
private static final BigDecimal LOYALTY_DISCOUNT_5_PLUS = new BigDecimal("0.15"); // 15% off for 5+ bookings
```

#### New Methods

**calculateLoyaltyDiscount(User customer)**
- Calculates loyalty discount based on customer's completed bookings
- Returns BigDecimal discount rate (0.05, 0.10, 0.15, or 0.00)

**countCompletedBookings(Long customerId)**
- Counts the number of completed bookings for a customer
- Used to determine loyalty tier

**getLoyaltyDiscountInfo(Long customerId)**
- Returns LoyaltyDiscountInfo record with:
  - `percentage`: Discount percentage (0, 5, 10, or 15)
  - `message`: User-friendly message with emoji (🌟, ⭐, 💫)
  - `completedBookings`: Total completed bookings count

#### Updated createBooking() Method
```java
// Calculate early booking discount
long daysInAdvance = ChronoUnit.DAYS.between(LocalDate.now(), bookingDTO.getPickupDate());
BigDecimal earlyBookingDiscount = calculateEarlyBookingDiscount(daysInAdvance);

// Calculate loyalty discount based on previous bookings
BigDecimal loyaltyDiscount = calculateLoyaltyDiscount(customer);

// Apply the higher discount (early booking or loyalty)
BigDecimal discountRate = earlyBookingDiscount.max(loyaltyDiscount);
```

### 2. BookingController.java Updates

#### New Endpoint
```
GET /api/bookings/loyalty-discount/{customerId}
```

**Response:**
```json
{
  "percentage": 10,
  "message": "⭐ Gold Member! 10% loyalty discount applied!",
  "completedBookings": 3
}
```

### 3. BookingRepository.java Updates

#### New Method
```java
List<Booking> findByCustomer_IdAndStatus(Long customerId, BookingStatus status);
```

## Frontend Implementation

### 1. BookingForm.tsx Updates

#### State Management
```typescript
const [loyaltyDiscount, setLoyaltyDiscount] = useState<any>(null);
```

#### Fetch Loyalty Discount
```typescript
useEffect(() => {
  const user = localStorage.getItem('user');
  if (user) {
    const userId = JSON.parse(user).id;
    bookingAPI.getLoyaltyDiscount(userId).then(r => setLoyaltyDiscount(r.data)).catch(() => {});
  }
}, [vehicleId]);
```

#### Display Loyalty Discount Banner
```typescript
{loyaltyDiscount && loyaltyDiscount.percentage > 0 && (
  <div className="mb-6 p-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl flex items-center gap-3">
    <FiPercent className="text-2xl" />
    <div>
      <p className="font-bold">{loyaltyDiscount.message}</p>
      <p className="text-sm">You have {loyaltyDiscount.completedBookings} completed booking{loyaltyDiscount.completedBookings > 1 ? 's' : ''}</p>
    </div>
  </div>
)}
```

### 2. API Integration (api.ts)

#### New API Method
```typescript
export const bookingAPI = {
  // ... existing methods
  getLoyaltyDiscount: (customerId: number) => api.get(`/bookings/loyalty-discount/${customerId}`),
};
```

## How It Works

### Step 1: Customer Completes Bookings
- Customer makes bookings and completes them (status = COMPLETED)
- System tracks the number of completed bookings

### Step 2: Loyalty Tier Assignment
- **1-2 completed bookings** → Silver Member (5% discount)
- **3-4 completed bookings** → Gold Member (10% discount)
- **5+ completed bookings** → VIP Member (15% discount)

### Step 3: Discount Application
When creating a new booking:
1. Calculate early booking discount (based on pickup date)
2. Calculate loyalty discount (based on completed bookings)
3. Apply the **higher** of the two discounts
4. Display both discounts to the customer

### Step 4: Display to Customer
- Show loyalty discount banner with tier status
- Display completed bookings count
- Show discount percentage and savings amount

## Example Scenarios

### Scenario 1: New Customer with Early Booking
- Completed bookings: 0
- Booking date: 30 days in advance
- **Applied discount**: 15% (early booking)
- **Message**: "🎉 Early Booking Discount! Save 15%"

### Scenario 2: Gold Member with Last-Minute Booking
- Completed bookings: 3
- Booking date: 2 days in advance
- **Applied discount**: 10% (loyalty)
- **Message**: "⭐ Gold Member! 10% loyalty discount applied!"

### Scenario 3: VIP Member with Early Booking
- Completed bookings: 5
- Booking date: 20 days in advance
- **Applied discount**: 15% (both are equal, VIP wins)
- **Message**: "💫 VIP Member! 15% loyalty discount applied!"

## Database Considerations

### Booking Status Values
- `PENDING`: Initial booking state
- `CONFIRMED`: Booking confirmed by customer
- `ACTIVE`: Rental in progress
- **`COMPLETED`**: Rental completed (counted for loyalty)
- `CANCELLED`: Booking cancelled (not counted)

### Query Performance
The `countCompletedBookings()` method queries:
```sql
SELECT COUNT(*) FROM bookings 
WHERE customer_id = ? AND status = 'COMPLETED'
```

For high-traffic systems, consider:
- Adding an index on `(customer_id, status)`
- Caching loyalty tier in User entity
- Periodic batch updates

## Testing

### Test Cases

1. **New Customer (No Completed Bookings)**
   - Expected: No loyalty discount
   - Message: "Complete your first booking to unlock loyalty discounts!"

2. **Silver Member (1-2 Bookings)**
   - Expected: 5% loyalty discount
   - Message: "✨ Silver Member! 5% loyalty discount applied!"

3. **Gold Member (3-4 Bookings)**
   - Expected: 10% loyalty discount
   - Message: "⭐ Gold Member! 10% loyalty discount applied!"

4. **VIP Member (5+ Bookings)**
   - Expected: 15% loyalty discount
   - Message: "💫 VIP Member! 15% loyalty discount applied!"

5. **Discount Comparison**
   - Early booking (15%) vs Loyalty (10%) → Apply 15%
   - Early booking (5%) vs Loyalty (10%) → Apply 10%

## API Endpoints

### Get Loyalty Discount Info
```
GET /api/bookings/loyalty-discount/{customerId}

Response:
{
  "percentage": 10,
  "message": "⭐ Gold Member! 10% loyalty discount applied!",
  "completedBookings": 3
}
```

### Create Booking (with Discount)
```
POST /api/bookings

Request:
{
  "customerId": 1,
  "vehicleId": 5,
  "pickupDate": "2026-04-15",
  "returnDate": "2026-04-20",
  ...
}

Response:
{
  "id": 123,
  "discountPercentage": 10,
  "discountAmount": 500.00,
  "rentalAmount": 4500.00,
  "totalAmount": 4500.00,
  ...
}
```

## Future Enhancements

1. **Referral Bonuses**: Extra discount for referring friends
2. **Seasonal Promotions**: Combine with seasonal discounts
3. **Loyalty Points**: Earn points per booking, redeem for discounts
4. **Birthday Specials**: Extra discount on customer's birthday
5. **Tier Expiry**: Reset tier if no bookings in 12 months
6. **Tiered Benefits**: VIP members get free insurance, GPS, etc.

## Troubleshooting

### Issue: Loyalty discount not showing
**Solution**: 
- Verify customer has completed bookings (status = COMPLETED)
- Check if early booking discount is higher
- Ensure user is logged in and localStorage has user data

### Issue: Discount not applied to booking
**Solution**:
- Verify booking creation includes discount calculation
- Check BookingService.createBooking() logic
- Ensure customer ID is correctly passed

### Issue: API endpoint returns 404
**Solution**:
- Verify BookingController has the loyalty-discount endpoint
- Check URL format: `/api/bookings/loyalty-discount/{customerId}`
- Ensure customerId is a valid number

## Files Modified

1. **Backend**
   - `BookingService.java` - Added loyalty discount calculation
   - `BookingController.java` - Added loyalty discount endpoint
   - `BookingRepository.java` - Added query method

2. **Frontend**
   - `BookingForm.tsx` - Display loyalty discount info
   - `api.ts` - Added API method for loyalty discount

## Summary

The loyalty discount system rewards repeat customers with discounts based on their booking history. Combined with early booking discounts, customers can save up to 15% on their rentals. The system automatically applies the higher discount and displays tier status to encourage customer loyalty.
