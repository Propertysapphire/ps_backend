/**
 * PROPERTY SAPPHIRE - MASTER DATABASE
 * Comprehensive real estate dataset for ongoing flats, villas, commercial office spaces,
 * plotted developments, trusted builders, video showcases, and testimonials.
 */

export const PROPERTY_DATA = {
  // 14 Real Estate Developers
  builders: [
    {
      id: "prestige",
      name: "Prestige Group",
      shortName: "Prestige",
      established: "1986",
      headquarters: "Bengaluru",
      badge: "Iconic Developer",
      tagline: "Adds Prestige to Your Life",
      color: "#102B50",
      accent: "#C6A15B",
      notableProjects: "Kingfisher Towers, Golfshire, High Fields"
    },
    {
      id: "godrej",
      name: "Godrej Properties",
      shortName: "Godrej",
      established: "1990",
      headquarters: "Mumbai",
      badge: "Legacy of Trust",
      tagline: "Brighter Living, Sustainable Future",
      color: "#0B4C33",
      accent: "#E5C378",
      notableProjects: "Godrej Woods, Godrej Two, Palm Retreat"
    },
    {
      id: "sattva",
      name: "Sattva Group",
      shortName: "Sattva",
      established: "1993",
      headquarters: "Bengaluru",
      badge: "Commercial & Residential Pioneer",
      tagline: "Building What Matters",
      color: "#8B263E",
      accent: "#C6A15B",
      notableProjects: "Sattva Lumina, Knowledge Capital, Opus"
    },
    {
      id: "lodha",
      name: "Lodha",
      shortName: "Lodha Group",
      established: "1980",
      headquarters: "Mumbai",
      badge: "India's No. 1 Luxury Developer",
      tagline: "Building a Better Life",
      color: "#182B49",
      accent: "#C6A15B",
      notableProjects: "The World Towers, Lodha Park, Supremus"
    },
    {
      id: "dsmax",
      name: "DS-MAX",
      shortName: "DS-MAX Properties",
      established: "2007",
      headquarters: "Bengaluru",
      badge: "Value & Reliability",
      tagline: "Your Dream Home Guaranteed",
      color: "#1A365D",
      accent: "#38A169",
      notableProjects: "DS-MAX Skycity, Starlit, Sovereign"
    },
    {
      id: "birla",
      name: "Birla Estates",
      shortName: "Birla Estates",
      established: "2016",
      headquarters: "Mumbai",
      badge: "Century of Birla Heritage",
      tagline: "LifeDesigned Spaces",
      color: "#6B1D2F",
      accent: "#C6A15B",
      notableProjects: "Birla Niyaara, Birla Tisya, Navya"
    },
    {
      id: "sobha",
      name: "Sobha",
      shortName: "Sobha Limited",
      established: "1995",
      headquarters: "Bengaluru",
      badge: "Precision German Engineering",
      tagline: "Passion at Work",
      color: "#1E3A8A",
      accent: "#F59E0B",
      notableProjects: "Sobha Neopolis, International City, Dream Acres"
    },
    {
      id: "brigade",
      name: "Brigade Group",
      shortName: "Brigade",
      established: "1986",
      headquarters: "Bengaluru",
      badge: "Landmark Townships",
      tagline: "Building Positive Experiences",
      color: "#0F766E",
      accent: "#C6A15B",
      notableProjects: "Brigade Atmosphere, Tech Gardens, Oasis"
    },
    {
      id: "puravankara",
      name: "Puravankara",
      shortName: "Puravankara Limited",
      established: "1975",
      headquarters: "Bengaluru",
      badge: "4+ Decades Excellence",
      tagline: "Where Life Meets Elegance",
      color: "#1E293B",
      accent: "#38BDF8",
      notableProjects: "Purva Tivoli Hills, Somerset, Atmosphere"
    },
    {
      id: "embassy",
      name: "Embassy Group",
      shortName: "Embassy",
      established: "1993",
      headquarters: "Bengaluru",
      badge: "Grade-A Work & Bespoke Living",
      tagline: "Enhancing Lives",
      color: "#172554",
      accent: "#C6A15B",
      notableProjects: "Embassy Boulevard, Embassy One, Manyata"
    },
    {
      id: "assetz",
      name: "Assetz Property Group",
      shortName: "Assetz",
      established: "2006",
      headquarters: "Singapore / Bengaluru",
      badge: "Design-Led Architecture",
      tagline: "Better Corners, Smarter Living",
      color: "#155E75",
      accent: "#E5C378",
      notableProjects: "Assetz Earth & Essence, Marq, Sun & Sanctum"
    },
    {
      id: "adarsh",
      name: "Adarsh Developers",
      shortName: "Adarsh",
      established: "1988",
      headquarters: "Bengaluru",
      badge: "Villa Community Pioneer",
      tagline: "Gated Luxury Living",
      color: "#042F2E",
      accent: "#C6A15B",
      notableProjects: "Palm Meadows Reserve, Palm Retreat, Sanctuary"
    },
    {
      id: "shriram",
      name: "Shriram Properties",
      shortName: "Shriram",
      established: "1995",
      headquarters: "Bengaluru",
      badge: "Shriram Group Trust",
      tagline: "Homes That People Love",
      color: "#B45309",
      accent: "#102B50",
      notableProjects: "Shriram Earth, Greenfield, Chirping Woods"
    },
    {
      id: "century",
      name: "Century Real Estate",
      shortName: "Century",
      established: "1973",
      headquarters: "Bengaluru",
      badge: "50-Year Land Legacy",
      tagline: "Thinking Ahead",
      color: "#1E1B4B",
      accent: "#C6A15B",
      notableProjects: "Century Greens, Seasons, Ethos"
    }
  ],

  // 1. ONGOING RESIDENTIAL PROJECTS – FLATS (6 verified projects)
  flats: [
    {
      id: "flat-1",
      name: "Prestige Kingfisher Enclave",
      builder: "Prestige Group",
      location: "Ashok Nagar / Central CBD, Bengaluru",
      city: "Bengaluru",
      category: "Flats",
      configurations: ["3 BHK", "4 BHK", "Penthouse"],
      startingPrice: "₹ 3.85 Cr",
      rawPrice: 38500000,
      priceLabel: "₹3.85 Cr onwards",
      status: "Ready to Move",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1251/310/PR/170915/000214",
      area: "2,650 - 4,800 sq.ft.",
      possession: "Immediate",
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Private Elevator Foyer",
        "Infinity Skyline Pool",
        "Bespoke Concierge 24/7",
        "Imported Italian Marble",
        "Clubhouse & Cigar Lounge",
        "Spa & Hydrotherapy Deck"
      ],
      description: "Iconic high-rise residences presenting expansive 270-degree panoramic skylines, bespoke Italian fittings, and elite concierge services in the heart of the central luxury corridor."
    },
    {
      id: "flat-2",
      name: "Godrej Sky Greens",
      builder: "Godrej Properties",
      location: "Kharadi, Pune",
      city: "Pune",
      category: "Flats",
      configurations: ["2 BHK", "3 BHK"],
      startingPrice: "₹ 1.15 Cr",
      rawPrice: 11500000,
      priceLabel: "₹1.15 Cr onwards",
      status: "Under Construction",
      statusType: "ongoing",
      reraId: "P52100024628",
      area: "890 - 1,420 sq.ft.",
      possession: "December 2027",
      images: [
        "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "1-Hectare Forest Central Park",
        "Purified Air Ventilation",
        "Rooftop Infinity Deck",
        "Badminton & Squash Courts",
        "Kids Adventure Amphitheater",
        "EV Smart Charging Bays"
      ],
      description: "Urban biophilic homes enveloped in 1,000+ planted oxygen-enriching trees, double-height lifestyle balconies, and seamless connectivity to Pune's prime IT parks."
    },
    {
      id: "flat-3",
      name: "Birla Niyaara Grand Seafront",
      builder: "Birla Estates",
      location: "Worli, South Mumbai",
      city: "Mumbai",
      category: "Flats",
      configurations: ["2 BHK", "3 BHK", "4 BHK"],
      startingPrice: "₹ 4.95 Cr",
      rawPrice: 49500000,
      priceLabel: "₹4.95 Cr onwards",
      status: "Under Construction",
      statusType: "ongoing",
      reraId: "P51900031916",
      area: "1,150 - 2,850 sq.ft.",
      possession: "March 2028",
      images: [
        "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Arabian Sea Panoramic Views",
        "LEED Platinum Certified",
        "3 Clubhouses spanning 67,000 sq.ft.",
        "Heated Indoor Lap Pool",
        "Private Screening Theater",
        "High-Speed Destination Elevators"
      ],
      description: "India's landmark 14-acre integrated development in Worli, designed by Foster + Partners and Sasaki, marrying century-old Birla legacy with uninterrupted Arabian Sea vistas."
    },
    {
      id: "flat-4",
      name: "Sobha Neopolis",
      builder: "Sobha",
      location: "Panathur, Outer Ring Road, Bengaluru",
      city: "Bengaluru",
      category: "Flats",
      configurations: ["1 BHK", "2 BHK", "3 BHK", "4 BHK"],
      startingPrice: "₹ 92 Lakhs",
      rawPrice: 9200000,
      priceLabel: "₹92 Lakhs onwards",
      status: "Newly Launched",
      statusType: "new",
      reraId: "PRM/KA/RERA/1251/308/PR/200923/006282",
      area: "650 - 2,480 sq.ft.",
      possession: "December 2028",
      images: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Grecian Classical Architecture",
        "3 Grand Thematic Clubhouses",
        "4 Themed Resort Pools",
        "Signature Sobha German Engineering",
        "Olympic Skate Park & Velodrome",
        "Co-working Lounge & Library"
      ],
      description: "A spectacular 25-acre Greek-themed architectural wonder situated directly off the Marathahalli-ORR tech hub, showcasing Sobha's backward-integrated craftsmanship."
    },
    {
      id: "flat-5",
      name: "Sattva Lumina",
      builder: "Sattva Group",
      location: "Yelahanka, North Bengaluru",
      city: "Bengaluru",
      category: "Flats",
      configurations: ["2 BHK", "3 BHK"],
      startingPrice: "₹ 1.08 Cr",
      rawPrice: 10800000,
      priceLabel: "₹1.08 Cr onwards",
      status: "Under Construction",
      statusType: "ongoing",
      reraId: "PRM/KA/RERA/1251/309/PR/180224/006629",
      area: "980 - 1,560 sq.ft.",
      possession: "June 2028",
      images: [
        "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Smart Home Automation",
        "Rooftop Stargazing Deck",
        "Co-working Glass Pods",
        "Squash & Indoor Badminton",
        "Hydroponic Garden Trail",
        "High-Speed EV Chargers"
      ],
      description: "Modern, tech-integrated smart residences located just 20 minutes from the Kempegowda International Airport with swift access to Aerospace SEZ."
    },
    {
      id: "flat-6",
      name: "Brigade Atmosphere Sky Residences",
      builder: "Brigade Group",
      location: "Devanahalli, Bengaluru",
      city: "Bengaluru",
      category: "Flats",
      configurations: ["3 BHK", "4 BHK"],
      startingPrice: "₹ 2.65 Cr",
      rawPrice: 26500000,
      priceLabel: "₹2.65 Cr onwards",
      status: "Ready to Move",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1250/303/PR/170916/000494",
      area: "2,150 - 3,400 sq.ft.",
      possession: "Immediate",
      images: [
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Sky Bridge Architectural Club",
        "Traditional Central Courtyard",
        "Full Tennis Courts",
        "Banqueting Lawn & Pavilion",
        "Solar Water & Rain Harvesting",
        "Dedicated Multi-Car Basement"
      ],
      description: "Cluster-styled sky villas that seamlessly replicate the warmth of traditional courtyard living with modern high-rise security and sprawling scenic landscapes."
    }
  ],

  // 2. EXCLUSIVE LUXURY VILLAS (6 verified luxury villa projects)
  villas: [
    {
      id: "villa-1",
      name: "Prestige Golfshire Signature Villas",
      builder: "Prestige Group",
      location: "Nandi Hills Road, Bengaluru North",
      city: "Bengaluru",
      category: "Villas",
      plotArea: "7,500 - 10,200 sq.ft.",
      builtUpArea: "5,890 - 7,450 sq.ft.",
      configurations: ["4 BHK Villa", "5 BHK Presidential"],
      startingPrice: "₹ 8.50 Cr",
      priceRange: "₹8.50 Cr - ₹14.00 Cr",
      rawPrice: 85000000,
      status: "Ready to Move",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1250/303/PR/170915/000109",
      images: [
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "18-Hole Championship Golf Course",
        "Private Heated Plunge Pool",
        "JW Marriott Managed Clubhouse",
        "Helipad Access on Campus",
        "Lakefront Scenic Verandahs",
        "Private 3-Car Covered Portico"
      ],
      description: "Set against the panoramic backdrop of pristine Nandi Hills, these golf villas redefine ultra-luxury living with private pools, manicured fairways, and 5-star hotel concierge."
    },
    {
      id: "villa-2",
      name: "Sobha International City Villas",
      builder: "Sobha",
      location: "Sector 109, Dwarka Expressway, Gurgaon",
      city: "Delhi NCR",
      category: "Villas",
      plotArea: "4,500 - 6,200 sq.ft.",
      builtUpArea: "4,200 - 5,600 sq.ft.",
      configurations: ["4 BHK Villa", "5 BHK Villa"],
      startingPrice: "₹ 6.20 Cr",
      priceRange: "₹6.20 Cr - ₹9.80 Cr",
      rawPrice: 62000000,
      status: "Ready to Move",
      statusType: "ready",
      reraId: "HRERA-PKL-GGM-1488-2019",
      images: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Private In-Villa Otis Elevator",
        "Double Height Living Rooms",
        "Daikin VRV Central AC Installed",
        "65,000 sq.ft. International Club",
        "Private Landscaped Lawn",
        "4-Tier Hi-Tech Perimeter Security"
      ],
      description: "A benchmark 150-acre low-density villa township designed for corporate captains and diplomats, strategically positioned just 15 minutes from New Delhi's IGI Airport."
    },
    {
      id: "villa-3",
      name: "Embassy Boulevard Royale",
      builder: "Embassy Group",
      location: "Bellary Road, North Bengaluru",
      city: "Bengaluru",
      category: "Villas",
      plotArea: "6,800 - 9,500 sq.ft.",
      builtUpArea: "5,400 - 7,200 sq.ft.",
      configurations: ["4 BHK Villa", "5 BHK Villa"],
      startingPrice: "₹ 7.90 Cr",
      priceRange: "₹7.90 Cr - ₹12.50 Cr",
      rawPrice: 79000000,
      status: "Ready to Move",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1250/303/PR/170916/000492",
      images: [
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Andy Fisher Workshop Architecture",
        "Private Saltwater Pool & Deck",
        "100,000 sq.ft. Club Boulevard",
        "Biometric Smart Home Controls",
        "28 Mature Boulevard Trees per Villa",
        "Dedicated Butler & Staff Quarters"
      ],
      description: "Fifty-one bespoke architectural masterpieces crafted by award-winning Singaporean architects, complete with private pools, serene water features, and expansive terrace suites."
    },
    {
      id: "villa-4",
      name: "Adarsh Palm Meadows Reserve",
      builder: "Adarsh Developers",
      location: "Varthur Road, Whitefield, Bengaluru",
      city: "Bengaluru",
      category: "Villas",
      plotArea: "5,200 - 8,000 sq.ft.",
      builtUpArea: "4,650 - 6,100 sq.ft.",
      configurations: ["4 BHK Villa"],
      startingPrice: "₹ 5.50 Cr",
      priceRange: "₹5.50 Cr - ₹8.25 Cr",
      rawPrice: 55000000,
      status: "Ready to Move",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1251/446/PR/171015/000854",
      images: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Timeless Victorian Gabled Rooflines",
        "Sprawling Private Front & Back Lawns",
        "Olympic-Length Outdoor & Indoor Pools",
        "Squash, Tennis & Badminton Arena",
        "Banquet Hall & Gourmet Bistro",
        "100% Redundant Generator Backup"
      ],
      description: "The gold standard of gated villa communities in India, enveloped by majestic Canary palm groves, private manicured greens, and an active community of global leaders."
    },
    {
      id: "villa-5",
      name: "Godrej Palm Retreat Sovereign Villas",
      builder: "Godrej Properties",
      location: "Sector 150, Noida Expressway",
      city: "Delhi NCR",
      category: "Villas",
      plotArea: "4,000 - 5,500 sq.ft.",
      builtUpArea: "3,900 - 4,800 sq.ft.",
      configurations: ["4 BHK Villa", "5 BHK Villa"],
      startingPrice: "₹ 4.80 Cr",
      priceRange: "₹4.80 Cr - ₹7.20 Cr",
      rawPrice: 48000000,
      status: "Under Construction",
      statusType: "ongoing",
      reraId: "UPRERAPRJ745601",
      images: [
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Direct Overlook to 42-Acre City Park",
        "Resort-Styled Floating Cabanas",
        "Sunlit Double-Height Glass Atriums",
        "Sky Balconies with Jacuzzis",
        "Underground Utility Ducts",
        "24-Hour Valet and Concierge"
      ],
      description: "Resort-inspired low-density luxury villas adjoining Delhi NCR's greenest 42-acre park, featuring tranquil floating gazebos and bespoke architectural finishes."
    },
    {
      id: "villa-6",
      name: "Assetz Earth & Essence Signature Villas",
      builder: "Assetz Property Group",
      location: "Off International Airport Road, Bengaluru",
      city: "Bengaluru",
      category: "Villas",
      plotArea: "3,600 - 5,200 sq.ft.",
      builtUpArea: "3,450 - 4,600 sq.ft.",
      configurations: ["4 BHK Villa"],
      startingPrice: "₹ 3.95 Cr",
      priceRange: "₹3.95 Cr - ₹5.80 Cr",
      rawPrice: 39500000,
      status: "Under Construction",
      statusType: "ongoing",
      reraId: "PRM/KA/RERA/1251/309/PR/180602/001851",
      images: [
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Biophilic Green Roofs & Courtyards",
        "Native Stone & Timber Masonry",
        "Organic Citrus Community Orchards",
        "Equestrian & Riding Club Proximity",
        "Rainwater Aquifer Recharge Systems",
        "Glass Solarium Workstations"
      ],
      description: "Eco-luxurious sustainable villas harmonizing natural stone construction, internal skylit courtyards, and organic farm surroundings with smart contemporary aesthetics."
    }
  ],

  // 3. PREMIUM COMMERCIAL & OFFICE SPACES (6 verified Grade-A projects)
  commercial: [
    {
      id: "comm-1",
      name: "Prestige Tech Cloud Business Campus",
      builder: "Prestige Group",
      location: "Devanahalli Highway, Bengaluru North",
      city: "Bengaluru",
      category: "Office Space",
      availableArea: "8,000 - 65,000 sq.ft.",
      propertyType: "Grade-A Corporate Tech Campus",
      startingPrice: "₹ 11,500 / sq.ft.",
      priceLabel: "₹11,500/sq.ft. (or ₹82/sq.ft. lease)",
      rawPrice: 11500,
      parking: "1:400 sq.ft. Dedicated Multi-Level Car Parking",
      status: "Ready for Fit-out",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1250/303/PR/181219/002235",
      images: [
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "LEED Platinum Certified Green Building",
        "Multi-Cuisine Corporate Food Court",
        "High-Speed Destination Elevators",
        "Zero-Discharge Water Treatment",
        "100% N+1 DG Power Redundancy",
        "Integrated Daycare & Wellness Center"
      ],
      description: "State-of-the-art corporate park designed for Fortune 500 GCCs and IT conglomerates, situated along the International Airport growth corridor."
    },
    {
      id: "comm-2",
      name: "Embassy One Pinnacle Towers",
      builder: "Embassy Group",
      location: "Hebbal / Bellary Road, Bengaluru",
      city: "Bengaluru",
      category: "Office Space",
      availableArea: "4,500 - 28,000 sq.ft.",
      propertyType: "Ultra-Grade-A Corporate Suites",
      startingPrice: "₹ 18,500 / sq.ft.",
      priceLabel: "₹18,500/sq.ft. (or ₹145/sq.ft. lease)",
      rawPrice: 18500,
      parking: "Executive Basements + Valet Service",
      status: "Ready to Move",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1251/309/PR/171014/000421",
      images: [
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Direct Four Seasons Hotel Integration",
        "Private Rooftop Executive Helipad",
        "Triple-Height Marble Grand Atrium",
        "State-of-the-Art Boardrooms",
        "Bespoke White-Glove Concierge",
        "Meru Glass Acoustic Insulation"
      ],
      description: "The city's most prestigious corporate address, uniting Fortune 500 family offices, investment firms, and global consulting leaders under one iconic glass facade."
    },
    {
      id: "comm-3",
      name: "Godrej Two Corporate Center",
      builder: "Godrej Properties",
      location: "Vikhroli East, Eastern Express Highway, Mumbai",
      city: "Mumbai",
      category: "Office Space",
      availableArea: "5,000 - 42,000 sq.ft.",
      propertyType: "Grade-A Sustainable Business Center",
      startingPrice: "₹ 22,000 / sq.ft.",
      priceLabel: "₹22,000/sq.ft. (or ₹160/sq.ft. lease)",
      rawPrice: 22000,
      parking: "1:500 sq.ft. Automated Parking + EV Stations",
      status: "Ready to Move",
      statusType: "ready",
      reraId: "P51800018042",
      images: [
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "IGBC Platinum Certified Green Facility",
        "Protected Mangrove Panoramic Views",
        "Central HVAC with MERV-14 Filtration",
        "Auditorium & Multi-Purpose Amphitheater",
        "Direct EE Highway & Metro Connectivity",
        "Curated High-Street Retail & Cafes"
      ],
      description: "An architectural tour de force combining nature and commercial efficiency, overlooking 2,000 acres of tranquil mangroves while offering rapid transit across Mumbai."
    },
    {
      id: "comm-4",
      name: "Brigade Tech Gardens",
      builder: "Brigade Group",
      location: "Brookefield, Whitefield, Bengaluru",
      city: "Bengaluru",
      category: "Office Space",
      availableArea: "6,000 - 50,000 sq.ft.",
      propertyType: "SEZ & Non-SEZ Enterprise Park",
      startingPrice: "₹ 10,800 / sq.ft.",
      priceLabel: "₹10,800/sq.ft. (or ₹75/sq.ft. lease)",
      rawPrice: 10800,
      parking: "5,000+ Multi-Level Car Parking Slots",
      status: "Ready for Fit-out",
      statusType: "ready",
      reraId: "PRM/KA/RERA/1251/310/PR/171015/000859",
      images: [
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "26-Acre Masterplanned Campus with GIC Singapore",
        "Upcoming Metro Station at Main Gate",
        "Central Outdoor Amphitheater & Gardens",
        "Day Care, Fitness Center & Clinic",
        "Large Efficient 40,000 sq.ft. Floor Plates",
        "Automated Building Management System"
      ],
      description: "A joint venture between Brigade and GIC Singapore, this world-class campus hosts leading global tech firms, offering scalable corporate headquarters."
    },
    {
      id: "comm-5",
      name: "Sattva Knowledge Capital",
      builder: "Sattva Group",
      location: "Financial District / HITEC City, Hyderabad",
      city: "Hyderabad",
      category: "Office Space",
      availableArea: "10,000 - 80,000 sq.ft.",
      propertyType: "Grade-A IT / ITES Mega Hub",
      startingPrice: "₹ 9,200 / sq.ft.",
      priceLabel: "₹9,200/sq.ft. (or ₹72/sq.ft. lease)",
      rawPrice: 9200,
      parking: "4 Basements + Multi-Tier Car Parking",
      status: "Ready to Move",
      statusType: "ready",
      reraId: "P02400000891",
      images: [
        "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "24/7 Operations with Biometric Turnstiles",
        "Double-Glazed Heat Reflective Glazing",
        "3,000-Seater Multi-Cuisine Food Court",
        "Fiber-Optic Gigabit Ring Redundancy",
        "Direct Outer Ring Road (ORR) Access",
        "In-House Bank Branches and ATMs"
      ],
      description: "A monumental Grade-A tech hub in Hyderabad's Financial District, providing expansive column-free floor plates and high floor-to-ceiling clearances."
    },
    {
      id: "comm-6",
      name: "Lodha Supremus Corporate Chambers",
      builder: "Lodha",
      location: "Lower Parel / Worli, South Mumbai",
      city: "Mumbai",
      category: "Office Space",
      availableArea: "2,500 - 15,000 sq.ft.",
      propertyType: "Boutique Luxury Corporate Suites",
      startingPrice: "₹ 28,000 / sq.ft.",
      priceLabel: "₹28,000/sq.ft. (or ₹210/sq.ft. lease)",
      rawPrice: 28000,
      parking: "2-3 Dedicated Basement Bays per Suite",
      status: "Ready to Move",
      statusType: "ready",
      reraId: "P51900000452",
      images: [
        "https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80"
      ],
      facilities: [
        "Italian Marble-Clad Lobbies",
        "Rooftop Executive Sky Lounge",
        "Card-Key Elevator Call Systems",
        "Fine-Dining Cafes & Executive Dining",
        "Fiber-Ready Structured Cabling",
        "Close to Lower Parel Railway Station"
      ],
      description: "Distinctive boutique office suites crafted specifically for growing mid-market enterprises, wealth managers, and corporate consultants in Mumbai's luxury business district."
    }
  ],

  // 4. PLOTS AND LAND DEVELOPMENTS (6 verified plotted developments)
  plots: [
    {
      id: "plot-1",
      name: "Godrej Woodland Plotted Haven",
      builder: "Godrej Properties",
      location: "Sarjapur Road Extension, East Bengaluru",
      city: "Bengaluru",
      category: "Plots",
      dimensions: ["30x40 ft (1,200 sq.ft.)", "30x50 ft (1,500 sq.ft.)", "40x60 ft (2,400 sq.ft.)"],
      availableSizes: "1,200 - 2,400 sq.ft.",
      startingPrice: "₹ 58 Lakhs",
      priceLabel: "₹58 Lakhs onwards",
      rawPrice: 5800000,
      approvals: "BMRDA Approved | RERA: PRM/KA/RERA/1251/308/PR/210219/003923",
      status: "Ready for Registration",
      statusType: "ready",
      images: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "45,000 sq.ft. Grand Resort Clubhouse",
        "16,500+ Indigenous Forest Trees",
        "8-Acre Themed Central Woodland Trail",
        "40ft & 50ft Wide Asphalt Roads",
        "Concealed Underground Cabling & Water",
        "Clear Legal Titles & Bank Approved"
      ],
      description: "A 100-acre masterplanned woodland wonderland where pristine green open spaces meet high-grade urban infrastructure, ideal for crafting your dream villa."
    },
    {
      id: "plot-2",
      name: "Century Greens Reserve",
      builder: "Century Real Estate",
      location: "Doddaballapur Main Road, North Bengaluru",
      city: "Bengaluru",
      category: "Plots",
      dimensions: ["30x40 ft (1,200 sq.ft.)", "30x50 ft (1,500 sq.ft.)", "40x60 ft (2,400 sq.ft.)", "50x80 ft (4,000 sq.ft.)"],
      availableSizes: "1,200 - 4,000 sq.ft.",
      startingPrice: "₹ 62 Lakhs",
      priceLabel: "₹62 Lakhs onwards",
      rawPrice: 6200000,
      approvals: "BIAAPA Approved | RERA Registered",
      status: "Ready for Registration",
      statusType: "ready",
      images: [
        "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Organic Community Farming Lots",
        "18-Acre Green Parkland & Gazebos",
        "24/7 Gated Security with CCTV Monitoring",
        "Underground Drainage & STP Plant",
        "Solar-Powered Boulevard Street Lights",
        "Children Play Parks and Outdoor Gym"
      ],
      description: "Sustainable plotted development situated near the upcoming 300-acre Foxconn high-tech facility and Kempegowda Airport, ensuring strong capital appreciation."
    },
    {
      id: "plot-3",
      name: "Purva Tivoli Hills (Italian Enclave)",
      builder: "Puravankara",
      location: "Devanahalli, Near Kempegowda Airport, Bengaluru",
      city: "Bengaluru",
      category: "Plots",
      dimensions: ["30x50 ft (1,500 sq.ft.)", "40x60 ft (2,400 sq.ft.)", "50x70 ft (3,500 sq.ft.)"],
      availableSizes: "1,500 - 3,500 sq.ft.",
      startingPrice: "₹ 74 Lakhs",
      priceLabel: "₹74 Lakhs onwards",
      rawPrice: 7400000,
      approvals: "BIAAPA & RERA Approved",
      status: "Ready for Fit-out & Build",
      statusType: "ready",
      images: [
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Renaissance Italian Piazza & Bell Tower",
        "Designer Classical Fountains",
        "Lap Pool & Hydro-Therapy Decks",
        "Clay Tennis Courts & Basketball Half-Court",
        "Lush Cypress Avenue Trees",
        "Grand Stone Archway Entrance"
      ],
      description: "Inspired by the romantic rolling hills of Tuscany, Italy, this gated plotted community offers cobblestone walkways, Italian landscaping, and luxury club facilities."
    },
    {
      id: "plot-4",
      name: "Shriram Earth Plotted Community",
      builder: "Shriram Properties",
      location: "Off Kanakapura Road, South Bengaluru",
      city: "Bengaluru",
      category: "Plots",
      dimensions: ["30x40 ft (1,200 sq.ft.)", "30x50 ft (1,500 sq.ft.)"],
      availableSizes: "1,200 - 1,800 sq.ft.",
      startingPrice: "₹ 46 Lakhs",
      priceLabel: "₹46 Lakhs onwards",
      rawPrice: 4600000,
      approvals: "BDA / BMRDA Compliant | RERA Registered",
      status: "Ready for Registration",
      statusType: "ready",
      images: [
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "12,000 sq.ft. Multi-Tier Clubhouse",
        "Acupressure Reflexology Footpaths",
        "Children's Sensory Play Lawns",
        "Underground Modern Sewage System",
        "24x7 Guarded Access Control",
        "Dedicated Overhead Water Reservoirs"
      ],
      description: "Carefully planned eco-friendly residential plots near the Art of Living campus, featuring seamless connectivity via the Silk Institute Metro station."
    },
    {
      id: "plot-5",
      name: "Brigade Oasis Master Plotted Development",
      builder: "Brigade Group",
      location: "Devanahalli, Bengaluru North",
      city: "Bengaluru",
      category: "Plots",
      dimensions: ["30x40 ft (1,200 sq.ft.)", "30x50 ft (1,500 sq.ft.)", "40x60 ft (2,400 sq.ft.)"],
      availableSizes: "1,200 - 2,400 sq.ft.",
      startingPrice: "₹ 68 Lakhs",
      priceLabel: "₹68 Lakhs onwards",
      rawPrice: 6800000,
      approvals: "BIAAPA Approved | RERA Certified",
      status: "Under Development",
      statusType: "ongoing",
      images: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "Signature Grand Entrance Monument",
        "Brigade Lifestyle Club & Wellness Deck",
        "Basketball Half-Court & Cricket Nets",
        "Rainwater Harvesting Recharge Wells",
        "60-Foot Wide Arterial Boulevards",
        "100% Clear Title Documentation"
      ],
      description: "A 45-acre master-planned plotted sanctuary located 15 minutes from Bengaluru Airport, offering grand tree-lined avenues and high future capital appreciation."
    },
    {
      id: "plot-6",
      name: "Sattva Green Groves",
      builder: "Sattva Group",
      location: "Nelamangala / Tumkur Road Highway, Bengaluru",
      city: "Bengaluru",
      category: "Plots",
      dimensions: ["30x40 ft (1,200 sq.ft.)", "30x50 ft (1,500 sq.ft.)", "40x60 ft (2,400 sq.ft.)"],
      availableSizes: "1,200 - 3,000 sq.ft.",
      startingPrice: "₹ 42 Lakhs",
      priceLabel: "₹42 Lakhs onwards",
      rawPrice: 4200000,
      approvals: "BMRDA Approved | Clear Title Guarantee",
      status: "Ready for Registration",
      statusType: "ready",
      images: [
        "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80"
      ],
      amenities: [
        "40ft Wide Asphalt Tree-Lined Roads",
        "Clubhouse with Indoor Snooker & Table Tennis",
        "Power Backup for All Common Utilities",
        "Continuous Perimeter Boundary Wall",
        "Underground Water & Drainage Piping",
        "Close to Bengaluru Metro Green Line"
      ],
      description: "Strategically located plotted haven on NH-48 corridor with easy access to Peenya industrial zone and North-West Bengaluru's upcoming expressway corridors."
    }
  ],

  // 5. PROPERTY VIDEO SHOWCASE – YOUTUBE
  videos: [
    {
      id: "vid-1",
      title: "Ultra-Luxury Penthouse & High-Rise Living - Bengaluru & Mumbai",
      subtitle: "Project Walkthrough & Lifestyle Showcase",
      youtubeId: "Jk7p7V_pX_E",
      duration: "04:35",
      type: "Featured Walkthrough",
      thumbnail: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=85",
      description: "Take an immersive 4K walkthrough inside premier residential penthouses, revealing soaring double-height ceilings, Italian marble living rooms, and private sky decks."
    },
    {
      id: "vid-2",
      title: "5 BHK Presidential Golf Villa Tour - Nandi Hills",
      subtitle: "Bespoke Villa Interior & Plunge Pool",
      youtubeId: "tgbNymZ7vqY",
      duration: "03:18",
      type: "Villa Walkthrough",
      thumbnail: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=600&q=80",
      description: "Experience resort-style villa living with expansive landscaped lawns, private plunge pools, and uninterrupted fairway greens."
    },
    {
      id: "vid-3",
      title: "Grade-A Sustainable Business Campus & Office Atrium Tour",
      subtitle: "Corporate Architecture & Facilities",
      youtubeId: "kJQP7kiw5Fk",
      duration: "05:12",
      type: "Commercial Tour",
      thumbnail: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
      description: "A comprehensive look at world-class commercial floor plates, high-speed destination elevators, and energy-efficient green building standards."
    },
    {
      id: "vid-4",
      title: "Masterplanned Plotted Community: Infrastructure & Drone Flythrough",
      subtitle: "Layout Tour & Location Connectivity",
      youtubeId: "9bZkp7q19f0",
      duration: "03:45",
      type: "Plotted Development Tour",
      thumbnail: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80",
      description: "Aerial drone footage showcasing 50-foot asphalt roads, underground utilities, lush community parks, and boundary security."
    }
  ],

  // 6. CUSTOMER TESTIMONIALS AND REVIEWS
  testimonials: [
    {
      id: "test-1",
      name: "Rajesh & Sunita Menon",
      role: "Senior Director, Global Semiconductor Firm",
      location: "Bengaluru",
      propertyCategory: "4 BHK Luxury Apartment",
      projectName: "Prestige Kingfisher Enclave",
      rating: 5,
      avatar: "RM",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      quote: "Property Sapphire made our home purchase extraordinarily smooth. From scheduling private viewings to navigating builder documentation and getting us preferential pricing, their transparency and professionalism are unmatched in India's real estate market.",
      verified: true,
      date: "October 2026"
    },
    {
      id: "test-2",
      name: "Vikramaditya Rathore",
      role: "Founder & Managing Partner, Rathore Ventures",
      location: "New Delhi / Bengaluru",
      propertyCategory: "Luxury Villa",
      projectName: "Embassy Boulevard Royale",
      rating: 5,
      avatar: "VR",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      quote: "I was looking for an ultra-exclusive gated villa close to the International Airport. Property Sapphire curated three exceptional off-market options and handled every legal due-diligence check thoroughly. Exceptional service!",
      verified: true,
      date: "August 2026"
    },
    {
      id: "test-3",
      name: "Neha Kapoor",
      role: "Chief Operating Officer, FinTech Innovations Ltd",
      location: "Mumbai",
      propertyCategory: "Commercial Office Space",
      projectName: "Godrej Two Corporate Center",
      rating: 5,
      avatar: "NK",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
      quote: "Acquiring a 22,000 sq.ft. Grade-A office floor plate requires rigorous technical evaluation. Property Sapphire’s commercial advisory team presented comparative floor-efficiency matrices and negotiated the best price per sq.ft. for our team.",
      verified: true,
      date: "September 2026"
    },
    {
      id: "test-4",
      name: "Dr. Anand Swaminathan",
      role: "Chief Cardiac Surgeon & Real Estate Investor",
      location: "Bengaluru",
      propertyCategory: "Plotted Development",
      projectName: "Godrej Woodland Plotted Haven",
      rating: 5,
      avatar: "AS",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      quote: "Plotted land investments often carry legal verification concerns. Property Sapphire verified every RERA certificate, BMRDA plan approval, and parent deed before recommending the project. I booked two 40x60 plots with absolute peace of mind.",
      verified: true,
      date: "November 2026"
    },
    {
      id: "test-5",
      name: "Priya & Arvind Deshmukh",
      role: "Senior Engineering Leads, US Tech Enterprise",
      location: "Pune / Bengaluru",
      propertyCategory: "3 BHK Premium Flat",
      projectName: "Sobha Neopolis",
      rating: 5,
      avatar: "PD",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
      quote: "As NRI buyers relocating back to India, we needed someone we could trust completely on the ground. Property Sapphire arranged live 360-degree video walkthroughs and secured pre-launch pricing directly from the developer.",
      verified: true,
      date: "July 2026"
    }
  ],

};

// Export to window
if (typeof window !== "undefined") {
  window.PROPERTY_DATA = PROPERTY_DATA;
}


export default PROPERTY_DATA;
