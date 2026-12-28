from django.core.management.base import BaseCommand
from bookings.models import Service


SEED_ITEMS = [
    {
        "category": "barber",
        "name": "The Brass Razor Studio",
        "location": "Anna Nagar, Chennai",
        "description": "Precision scissor cuts, hot towel straight-razor shaves, and botanical beard conditioning.",
        "price": 650,
        "price_unit": "session",
        "capacity_label": "45 min",
        "rating": 4.9,
        "image_url": "/src/assets/images/barber_classic_lounge_1798431618589.jpg",
        "amenities": ["Hot Towel Shave", "Head Massage", "Organic Oils", "Private Chair"],
        "time_slots": ["09:30 AM", "11:00 AM", "01:00 PM", "03:30 PM", "05:30 PM"],
    },
    {
        "category": "barber",
        "name": "Atelier Grooming Lounge",
        "location": "Nungambakkam, Chennai",
        "description": "Executive fade cuts, scalp detox rituals, and groom-party prep packages.",
        "price": 950,
        "price_unit": "session",
        "capacity_label": "60 min",
        "rating": 4.8,
        "image_url": "/src/assets/images/barber_royal_grooming_1798431620498.jpg",
        "amenities": ["Scalp Detox", "Espresso Bar", "Beard Sculpting"],
        "time_slots": ["10:00 AM", "11:30 AM", "02:00 PM", "04:00 PM", "06:00 PM"],
    },
    {
        "category": "hotel",
        "name": "The Parkside Executive Suite",
        "location": "Guindy, Chennai",
        "description": "Corner skyline suite featuring smoked oak paneling, king linen bedding, and breakfast.",
        "price": 6800,
        "price_unit": "night",
        "capacity_label": "Up to 3 guests",
        "rating": 4.9,
        "image_url": "/src/assets/images/hotel_grand_suite_1798431620379.jpg",
        "amenities": ["Breakfast Included", "High-Speed Wi-Fi", "Airport Transfer"],
        "time_slots": ["12:00 PM Check-in", "02:00 PM Check-in", "04:00 PM Check-in"],
    },
    {
        "category": "hotel",
        "name": "Cypress Courtyard Resort",
        "location": "East Coast Road, Mahabalipuram",
        "description": "Tranquil garden-facing boutique hotel built around a slate lap pool and stone terraces.",
        "price": 9400,
        "price_unit": "night",
        "capacity_label": "Up to 4 guests",
        "rating": 4.8,
        "image_url": "/src/assets/images/hotel_garden_resort_1798431622352.jpg",
        "amenities": ["Pool Access", "Private Terrace", "Coastal Dining"],
        "time_slots": ["01:00 PM Check-in", "02:00 PM Check-in", "03:00 PM Check-in"],
    },
    {
        "category": "hall",
        "name": "The Grand Coffered Ballroom",
        "location": "T. Nagar, Chennai",
        "description": "Column-free wedding and gala hall with 22-foot ceilings, stage lighting, and bridal suites.",
        "price": 85000,
        "price_unit": "day",
        "capacity_label": "Up to 650 guests",
        "rating": 4.9,
        "image_url": "/src/assets/images/hall_grand_ballroom_1798431620656.jpg",
        "amenities": ["Stage & Sound", "Bridal Suites", "Valet Parking", "Catering Kitchen"],
        "time_slots": ["Full Day", "Morning Slot", "Evening Reception"],
    },
    {
        "category": "hall",
        "name": "Travertine Atrium Pavilion",
        "location": "Adyar, Chennai",
        "description": "Glass-walled event hall suited for engagements, dinners, and corporate product launches.",
        "price": 48000,
        "price_unit": "day",
        "capacity_label": "Up to 250 guests",
        "rating": 4.8,
        "image_url": "/src/assets/images/hero_showcase_venue_1798431619050.jpg",
        "amenities": ["Natural Daylight", "AV Projector", "Outdoor Lawn"],
        "time_slots": ["Full Day", "Half Day Morning", "Evening Gala"],
    },
]


class Command(BaseCommand):
    help = "Seed initial Barber Shops, Hotels, and Function Halls into MySQL"

    def handle(self, *args, **options):
        created = 0
        for item in SEED_ITEMS:
            _, was_created = Service.objects.get_or_create(
                name=item["name"],
                category=item["category"],
                defaults=item,
            )
            if was_created:
                created += 1
        self.stdout.write(self.style.SUCCESS(f"Seed complete. Added {created} services."))
