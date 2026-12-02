package com.delivery.seeder;

import com.delivery.entity.*;
import com.delivery.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StoreRepository storeRepository;
    private final ItemRepository itemRepository;
    private final SubscriptionPlanRepository subscriptionPlanRepository;
    private final UserSubscriptionRepository userSubscriptionRepository;
    private final OrderRepository orderRepository;
    private final CourierLocationHistoryRepository locationHistoryRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository,
                          StoreRepository storeRepository,
                          ItemRepository itemRepository,
                          SubscriptionPlanRepository subscriptionPlanRepository,
                          UserSubscriptionRepository userSubscriptionRepository,
                          OrderRepository orderRepository,
                          CourierLocationHistoryRepository locationHistoryRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.storeRepository = storeRepository;
        this.itemRepository = itemRepository;
        this.subscriptionPlanRepository = subscriptionPlanRepository;
        this.userSubscriptionRepository = userSubscriptionRepository;
        this.orderRepository = orderRepository;
        this.locationHistoryRepository = locationHistoryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            System.out.println(">>> Database already initialized with users. Checking and topping up missing plans and subscriptions...");
            topUpMissingCatalogAndPasses();
            return;
        }

        System.out.println(">>> Seeding database with full multi-vendor catalog, Biriyanis, Tiffins, Home essentials, and Active Passes...");

        // 1. Users
        String encodedPassword = passwordEncoder.encode("password123");

        User customer = userRepository.save(User.builder()
                .name("Alex Customer")
                .email("customer@demo.com")
                .password(encodedPassword)
                .phone("+1 555-0101")
                .role(Role.ROLE_CUSTOMER)
                .address("742 Evergreen Terrace, Springfield")
                .latitude(12.9716)
                .longitude(77.5946)
                .build());

        User vendor = userRepository.save(User.builder()
                .name("Maria Chef")
                .email("vendor@demo.com")
                .password(encodedPassword)
                .phone("+1 555-0102")
                .role(Role.ROLE_VENDOR)
                .address("100 Market St, Springfield")
                .latitude(12.9720)
                .longitude(77.5950)
                .build());

        User deliveryPartner = userRepository.save(User.builder()
                .name("Dave Courier")
                .email("delivery@demo.com")
                .password(encodedPassword)
                .phone("+1 555-0103")
                .role(Role.ROLE_DELIVERY_PARTNER)
                .address("500 Fast Lane, Springfield")
                .latitude(12.9700)
                .longitude(77.5930)
                .build());

        userRepository.save(User.builder()
                .name("Sarah Admin")
                .email("admin@demo.com")
                .password(encodedPassword)
                .phone("+1 555-0104")
                .role(Role.ROLE_ADMIN)
                .address("1 Central Plaza, Springfield")
                .latitude(12.9716)
                .longitude(77.5946)
                .build());

        // 2. Stores
        // Store 1: Spice Symphony & Biryani Darbar (Restaurants)
        Store spiceSymphony = storeRepository.save(Store.builder()
                .name("Spice Symphony & Biryani Darbar")
                .description("Authentic Hyderabadi Dum Biryanis, Slow-Cooked Mughlai Curries, Tandoori Starters & Delicacies")
                .storeType(StoreType.RESTAURANT)
                .imageUrl("https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80")
                .address("12 Mahatma Gandhi Road, Central")
                .latitude(12.9725)
                .longitude(77.5960)
                .isOpen(true)
                .rating(4.9)
                .deliveryTimeMinutes(25)
                .minOrderAmount(150.0)
                .owner(vendor)
                .build());

        // Store 2: The Burger Hub
        Store burgerHub = storeRepository.save(Store.builder()
                .name("The Burger Hub")
                .description("Artisan smashed burgers, seasoned fries, and gourmet thick shakes")
                .storeType(StoreType.RESTAURANT)
                .imageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80")
                .address("45 High Street Avenue, Uptown")
                .latitude(12.9740)
                .longitude(77.5930)
                .isOpen(true)
                .rating(4.6)
                .deliveryTimeMinutes(25)
                .minOrderAmount(120.0)
                .owner(vendor)
                .build());

        // Store 3: Annapurna Homestyle Tiffins & Dosa Corner
        Store annapurnaTiffins = storeRepository.save(Store.builder()
                .name("Annapurna Homestyle Tiffins & Dosa Corner")
                .description("Nutritious pure homestyle daily breakfast, lunch & dinner tiffin boxes, crispy dosas, fluffy idlis, and flexible meal subscriptions")
                .storeType(StoreType.TIFFIN)
                .imageUrl("https://images.unsplash.com/photo-1613292443284-8d10ef9383fe?auto=format&fit=crop&w=800&q=80")
                .address("88 Heritage Lane, Suburbia")
                .latitude(12.9710)
                .longitude(77.5970)
                .isOpen(true)
                .rating(4.9)
                .deliveryTimeMinutes(20)
                .minOrderAmount(80.0)
                .owner(vendor)
                .build());

        // Store 4: FreshMart Supermarket & Home Essentials
        Store freshMart = storeRepository.save(Store.builder()
                .name("FreshMart Supermarket & Home Essentials")
                .description("Daily farm fresh dairy, vegetables, fruits, staples, atta, rice, cleaning & all home use household supplies delivered in minutes")
                .storeType(StoreType.GROCERY)
                .imageUrl("https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80")
                .address("200 City Center Road, Downtown")
                .latitude(12.9705)
                .longitude(77.5920)
                .isOpen(true)
                .rating(4.8)
                .deliveryTimeMinutes(15)
                .minOrderAmount(50.0)
                .owner(vendor)
                .build());

        // 3. Catalog Items
        // --- A. BIRIYANI & RESTAURANT DELICACIES (Spice Symphony) ---
        itemRepository.saveAll(List.of(
                Item.builder().name("Hyderabadi Chicken Dum Biryani").description("Long-grain fragrant basmati rice slow cooked on dum with marinated tender chicken, saffron, caramelized onions, served with spicy Mirchi Ka Salan and creamy raita").price(340.0).category("Biryani & Rice").imageUrl("https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(75).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Royal Mutton Dum Biryani").description("Succulent baby goat meat marinated overnight in aromatic whole spices, layered with aged basmati rice and saffron milk").price(440.0).category("Biryani & Rice").imageUrl("https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(50).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Lucknowi Awadhi Chicken Biryani").description("Mild, fragrant royal Awadhi biryani cooked in yakhni stock with delicate saffron notes and tender boneless chicken").price(350.0).category("Biryani & Rice").imageUrl("https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(60).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Kolkata Chicken Biryani with Egg & Aloo").description("Mildly spiced aromatic biryani with juicy chicken, golden fried egg, and the signature melt-in-mouth spiced potato").price(320.0).category("Biryani & Rice").imageUrl("https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(55).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Shahi Paneer Dum Biryani").description("Charcoal grilled paneer cubes marinated in tandoori spices and layered with dum-cooked basmati rice and mint").price(290.0).category("Biryani & Rice").imageUrl("https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(65).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Egg Dum Biryani Special").description("Flavored basmati rice cooked on dum with golden roasted boiled eggs, brown onions, and fresh mint").price(250.0).category("Biryani & Rice").imageUrl("https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(60).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Butter Chicken Special").description("Tender clay oven roasted chicken simmered in velvety tomato-butter-cream gravy with aromatic kasuri methi").price(320.0).category("Curries").imageUrl("https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(50).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Paneer Butter Masala").description("Cottage cheese chunks cooked in rich spiced onion-tomato and cashew nut gravy").price(270.0).category("Curries").imageUrl("https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Dal Makhani Slow-Simmered").description("Black lentils and red kidney beans slow cooked overnight with churned butter and fresh cream").price(220.0).category("Curries").imageUrl("https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(60).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Chicken Tikka Kebab (6 pcs)").description("Boneless chicken marinated in spiced yogurt and grilled in traditional clay tandoor oven").price(280.0).category("Starters").imageUrl("https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(45).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Butter Garlic Naan (2 pcs)").description("Soft leavened tandoor bread brushed with fresh crushed garlic, coriander, and melted butter").price(80.0).category("Breads").imageUrl("https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(120).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Gulab Jamun with Warm Rabri (2 pcs)").description("Soft golden milk dumplings soaked in rose cardamom sugar syrup topped with thick creamy rabri").price(110.0).category("Desserts").imageUrl("https://images.unsplash.com/photo-1589119908995-c6837fa14d48?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(60).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Creamy Mango Lassi").description("Traditional chilled yogurt smoothie blended with ripe Alphonso mango pulp").price(90.0).category("Beverages").imageUrl("https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(60).isAvailable(true).store(spiceSymphony).build(),
                // FoodFrenzy North Indian & Chinese Classics
                Item.builder().name("Afgani Chicken").description("Creamy charcoal-roasted chicken marinated with cashew paste, yogurt, and delicate white spices").price(410.0).category("Starters").imageUrl("https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(40).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Matka Chicken Handi").description("Traditional earthen-pot slow-simmered spicy chicken cooked with whole aromatics and ghee").price(510.0).category("Curries").imageUrl("https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(35).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Kadai Paneer").description("Fresh cottage cheese tossed with crunchy bell peppers, crushed coriander seeds, and thick tomato masala").price(290.0).category("Curries").imageUrl("https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(55).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Paneer Do Pyaza").description("Soft paneer cubes simmered with caramelized double-onions in rich spiced gravy").price(270.0).category("Curries").imageUrl("https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Chola Bhatura Combo").description("Spiced Punjabi chickpea curry paired with 2 fluffy golden deep-fried bhaturas and tangy pickle").price(180.0).category("North Indian").imageUrl("https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Laccha Paratha (2 pcs)").description("Multi-layered crisp flaky whole wheat tandoor paratha brushed with butter").price(60.0).category("Breads").imageUrl("https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(110).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Honey Chilli Potato").description("Crispy golden potato fingers glazed in sweet and spicy honey chili garlic sauce with sesame").price(150.0).category("Chinese").imageUrl("https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(65).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Desi Street Veg Chowmein").description("Wok-tossed noodles with crisp shredded cabbage, carrots, capsicum, and soy chili spice").price(150.0).category("Chinese").imageUrl("https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Tandoori Soya Chaap").description("Protein-rich marinated soya chaap sticks char-grilled and tossed in butter cream masala").price(210.0).category("Starters").imageUrl("https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(spiceSymphony).build(),
                Item.builder().name("Royal Saffron Kheer").description("Slow-reduced creamy milk pudding infused with cardamom, saffron strands, and toasted pistachios").price(95.0).category("Desserts").imageUrl("https://images.unsplash.com/photo-1589119908995-c6837fa14d48?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(45).isAvailable(true).store(spiceSymphony).build()
        ));

        // --- B. BURGER HUB ITEMS ---
        itemRepository.saveAll(List.of(
                Item.builder().name("Classic Double Cheeseburger").description("Two smashed beef patties, cheddar slices, pickles, diced onions, signature sauce").price(240.0).category("Burgers").imageUrl("https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(60).isAvailable(true).store(burgerHub).build(),
                Item.builder().name("Crispy Veggie Deluxe Burger").description("Golden vegetable patty topped with melted cheese, lettuce, tomato & herb mayo").price(180.0).category("Burgers").imageUrl("https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(burgerHub).build(),
                Item.builder().name("Peri Peri Loaded Fries").description("Crispy french fries tossed with spicy peri-peri dust and warm cheese sauce").price(130.0).category("Sides").imageUrl("https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(burgerHub).build(),
                Item.builder().name("Salted Caramel Milkshake").description("Rich vanilla ice cream blitzed with Himalayan salted caramel drizzle").price(140.0).category("Beverages").imageUrl("https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(40).isAvailable(true).store(burgerHub).build()
        ));

        // --- C. ALL TIFFIN SPECIALTIES (Annapurna Homestyle Tiffins) ---
        Item dailyThali = itemRepository.save(Item.builder()
                .name("Daily Executive Homestyle Lunch Thali")
                .description("3 Soft Wheat Phulkas, Fragrant Jeera Basmati Rice, Dal Tadka, Seasonal Paneer Sabji, Mixed Vegetable Curry, Crunchy Salad, Curd & Dessert")
                .price(150.0)
                .category("Thalis & Combos")
                .imageUrl("https://images.unsplash.com/photo-1613292443284-8d10ef9383fe?auto=format&fit=crop&w=600&q=80")
                .isVeg(true)
                .stockQuantity(150)
                .isAvailable(true)
                .store(annapurnaTiffins)
                .build());

        itemRepository.saveAll(List.of(
                Item.builder().name("Ghee Podi Idli (4 pcs)").description("Steamed button idlis tossed in roasted aromatic gunpowder (chutney podi) and pure golden desi cow ghee").price(110.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(100).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Steamy Rava Idli with Sagu (2 pcs)").description("Fluffy semolina idlis tempered with mustard, curry leaves, and cashews, served with potato sagu and coconut chutney").price(95.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Crispy Medu Vada (3 pcs)").description("Crisp golden fried urad dal donuts with a fluffy center, served with piping hot drumstick sambar and coconut & tomato chutneys").price(85.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(90).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Mysore Masala Dosa").description("Signature crisp golden dosa smeared with spicy garlic-red chili chutney and stuffed with spiced potato mash").price(120.0).category("Dosas").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(120).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Ghee Roast Paper Dosa").description("Extra-thin crispy paper dosa prepared with pure desi ghee, served with sambar and fresh chutneys").price(130.0).category("Dosas").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(100).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Rava Onion Dosa").description("Crisp lacy semolina crepe studded with finely chopped onions, green chilies, cumin seeds, and crushed pepper").price(115.0).category("Dosas").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(85).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Classic Butter Plain Dosa").description("Golden brown crispy plain dosa brushed with creamy white butter, served with hot sambar").price(90.0).category("Dosas").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(100).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Vegetable Mixed Uttapam").description("Thick savory rice pancake topped with fresh diced onions, tomatoes, grated carrots, green chilies, and cilantro").price(110.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("South Indian Mini Tiffin Combo").description("Power-packed platter: 1 Steamed Idli, 1 Crispy Medu Vada, 1 Mini Masala Dosa, and Sweet Pineapple Kesari").price(160.0).category("Thalis & Combos").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Poori Masala (3 pcs)").description("Fluffy golden deep-fried whole wheat pooris served with savory spiced potato-onion kurma").price(105.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(90).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Ven Pongal with Ghee & Cashews").description("Comforting porridge of rice and yellow moong dal tempered with black peppercorns, cumin, curry leaves, and fried cashews").price(95.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Homestyle Poha").description("Flattened rice flakes tempered with mustard seeds, crunchy roasted peanuts, green chilies, onions, and lime").price(80.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Upma & Pineapple Kesari Combo").description("Savory vegetable semolina upma paired with traditional melt-in-mouth saffron pineapple kesari").price(100.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(65).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Mysore Bonda (4 pcs)").description("Crispy outside and spongy inside flour dumplings flavored with crushed ginger, coconut bits, and green chilies").price(85.0).category("Tiffins").imageUrl("https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(75).isAvailable(true).store(annapurnaTiffins).build(),
                Item.builder().name("Pure South Indian Filter Coffee").description("Authentic strong decoction milk brew served piping hot in traditional brass tumbler").price(45.0).category("Beverages").imageUrl("https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(150).isAvailable(true).store(annapurnaTiffins).build()
        ));

        // --- D. ALL HOME USE ITEMS & GROCERY ESSENTIALS (FreshMart Supermarket) ---
        itemRepository.saveAll(List.of(
                // 1. Dairy, Eggs & Bread
                Item.builder().name("Fresh Farm Whole Milk (1L)").description("Pasteurized homogenized cow milk rich in calcium and vitamin D").price(65.0).category("Dairy & Eggs").imageUrl("https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Amul Salted Table Butter (500g)").description("Classic creamy salted pure cow & buffalo milk butter").price(275.0).category("Dairy & Eggs").imageUrl("https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(40).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Organic Farm Brown Eggs (12-Pack)").description("Free-range organic brown eggs rich in high biological value protein").price(120.0).category("Dairy & Eggs").imageUrl("https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80").isVeg(false).stockQuantity(60).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Fresh Soft Malai Paneer (200g)").description("Freshly curdled, spongy cottage cheese block perfect for curries and salads").price(95.0).category("Dairy & Eggs").imageUrl("https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Thick Probiotic Curd / Dahi (400g)").description("Natural creamy set curd with beneficial live cultures").price(45.0).category("Dairy & Eggs").imageUrl("https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Whole Wheat Sourdough Bread (400g)").description("Freshly baked artisanal loaf with no added sugar or preservatives").price(75.0).category("Bakery").imageUrl("https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(35).isAvailable(true).store(freshMart).build(),

                // 2. Staples, Atta, Rice & Ghee
                Item.builder().name("Aashirvaad Shudh Chakki Atta (5kg)").description("100% pure whole wheat flour processed with traditional stone-chakki grinding for super soft rotis").price(265.0).category("Staples & Grains").imageUrl("https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(60).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Daawat Rozana Super Basmati Rice (5kg)").description("Aged long-grain aromatic basmati rice ideal for everyday cooking and biryanis").price(380.0).category("Staples & Grains").imageUrl("https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Premium Unpolished Toor Dal (1kg)").description("High-protein yellow pigeon peas lentils free from artificial polish").price(165.0).category("Staples & Grains").imageUrl("https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Moong Dal Yellow Split (1kg)").description("Quick-cooking light yellow lentils rich in dietary fiber").price(140.0).category("Staples & Grains").imageUrl("https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(65).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Fortune Sunlite Refined Sunflower Oil (1L)").description("Light and healthy cooking oil enriched with vitamins A & D").price(155.0).category("Cooking Oils").imageUrl("https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Pure Desi Cow Ghee (500ml)").description("Traditional golden cow ghee with rich granular texture and aroma").price(360.0).category("Cooking Oils").imageUrl("https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(45).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Tata Salt Vacuum Evaporated (1kg)").description("Iodized pure white household table salt").price(28.0).category("Staples & Grains").imageUrl("https://images.unsplash.com/photo-1518110903418-d7486e580e06?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(120).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Pure White Crystal Sugar (1kg)").description("Sulfur-free clean sparkling crystal sugar for beverages and sweets").price(48.0).category("Staples & Grains").imageUrl("https://images.unsplash.com/photo-1581781870027-04212e231e96?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(95).isAvailable(true).store(freshMart).build(),

                // 3. Fresh Vegetables & Fruits
                Item.builder().name("Fresh Red Onions (1kg)").description("Pungent, crisp fresh garden onions essential for daily Indian cooking").price(35.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(100).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Golden Farm Potatoes (1kg)").description("Freshly harvested firm all-purpose potatoes").price(30.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(110).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Fresh Red Ripe Tomatoes (1kg)").description("Juicy, vine-ripened farm fresh local salad and gravy tomatoes").price(40.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(90).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Fresh Ginger & Garlic Combo (250g)").description("Handpicked spicy ginger root and firm pungent garlic cloves").price(45.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Fresh Green Chilies & Coriander Pack").description("Spicy fresh green chilies with a fragrant bunch of farm coriander leaves").price(25.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1588879462557-010df0fa733a?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Fresh Robusta Bananas (1 Dozen)").description("Sweet, naturally ripened golden bananas packed with potassium").price(60.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(55).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Crisp Shimla Apples (1kg)").description("High-altitude sweet and crunchy royal delicious red apples").price(180.0).category("Fresh Produce").imageUrl("https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(45).isAvailable(true).store(freshMart).build(),

                // 4. Pantry & Snacks
                Item.builder().name("Brooke Bond Red Label Tea (500g)").description("Rich taste and aroma blend with natural flavonoids for daily chai").price(260.0).category("Pantry & Snacks").imageUrl("https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(65).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Nescafé Classic Instant Coffee (100g)").description("100% pure roasted coffee beans granules for instant rich coffee").price(220.0).category("Pantry & Snacks").imageUrl("https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Maggi 2-Minute Masala Noodles (Pack of 4)").description("Favorite instant noodles with signature spice mix").price(56.0).category("Pantry & Snacks").imageUrl("https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(90).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Kitchen King Spices Trio (Turmeric, Chili, Coriander)").description("Pack of 3 x 100g pure essential aromatic Indian ground spices").price(110.0).category("Pantry & Snacks").imageUrl("https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(60).isAvailable(true).store(freshMart).build(),

                // 5. Home Cleaning & Personal Care (Home Use Items)
                Item.builder().name("Vim Lemon Dishwash Liquid Gel (750ml)").description("Concentrated grease-cutting gel for sparkling clean pots and utensils").price(145.0).category("Home Cleaning & Care").imageUrl("https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(55).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Surf Excel Matic Liquid Detergent (1L)").description("Top & front load washing machine liquid detergent for tough stain removal").price(230.0).category("Home Cleaning & Care").imageUrl("https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(45).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Dettol Liquid Handwash Pump (200ml)").description("Antibacterial germ defense liquid soap with refreshing pine fragrance").price(99.0).category("Personal Care").imageUrl("https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(70).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Dettol Antiseptic Liquid (500ml)").description("Proven disinfectant for home first-aid, surface sanitation, and laundry hygiene").price(195.0).category("Home Cleaning & Care").imageUrl("https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(45).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Colgate Total Dental Cream Toothpaste (150g)").description("12-hour antibacterial whole mouth shield protecting teeth and gums").price(130.0).category("Personal Care").imageUrl("https://images.unsplash.com/photo-1559591937-e10697c1d764?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(80).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Dove Deep Moisture Bath Soap (3-Pack x 100g)").description("Gentle moisturizing beauty cream bar soap for soft, nourished skin").price(165.0).category("Personal Care").imageUrl("https://images.unsplash.com/photo-1607006314392-e421d09e3e7f?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(55).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Head & Shoulders Cool Menthol Shampoo (340ml)").description("Anti-dandruff daily shampoo leaving hair fresh and flake-free").price(270.0).category("Personal Care").imageUrl("https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(40).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Lizol Floral Floor Surface Disinfectant (1L)").description("Kills 99.9% germs, removes tough floor stains, leaves pleasant floral aroma").price(185.0).category("Home Cleaning & Care").imageUrl("https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(50).isAvailable(true).store(freshMart).build(),
                Item.builder().name("Biodegradable Garbage Bags (Pack of 30)").description("Medium size durable leak-proof waste disposal bags with tie-strings").price(120.0).category("Home Cleaning & Care").imageUrl("https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(65).isAvailable(true).store(freshMart).build(),
                Item.builder().name("2-Ply Kitchen Paper Towel Rolls (Pack of 2)").description("Ultra-absorbent embossed paper towels for cleaning spills and food prep").price(110.0).category("Home Cleaning & Care").imageUrl("https://images.unsplash.com/photo-1584556812952-905ffd0c611a?auto=format&fit=crop&w=600&q=80").isVeg(true).stockQuantity(60).isAvailable(true).store(freshMart).build()
        ));

        // 4. Subscription Plans
        SubscriptionPlan planTrial = subscriptionPlanRepository.save(SubscriptionPlan.builder()
                .name("7-Day Breakfast & Tiffin Trial Pass")
                .description("Perfect 1-week pass for hot morning tiffins (Idli, Vada, Dosa, Pongal) delivered before 8:30 AM.")
                .price(699.0)
                .totalMeals(7)
                .validityDays(10)
                .mealType(MealType.BREAKFAST)
                .store(annapurnaTiffins)
                .isActive(true)
                .build());

        SubscriptionPlan planLunch = subscriptionPlanRepository.save(SubscriptionPlan.builder()
                .name("15-Day Homestyle Lunch Pass")
                .description("15 healthy, delicious executive thalis with phulkas, jeera rice, dal & sabji. Valid for 20 days with pause flexibility.")
                .price(1899.0)
                .totalMeals(15)
                .validityDays(20)
                .mealType(MealType.LUNCH)
                .store(annapurnaTiffins)
                .isActive(true)
                .build());

        SubscriptionPlan planDinner = subscriptionPlanRepository.save(SubscriptionPlan.builder()
                .name("15-Day Homestyle Dinner Pass")
                .description("Light, wholesome dinner phulkas and comforting curries. Ideal for working professionals.")
                .price(1899.0)
                .totalMeals(15)
                .validityDays(20)
                .mealType(MealType.DINNER)
                .store(annapurnaTiffins)
                .isActive(true)
                .build());

        SubscriptionPlan planMonthly = subscriptionPlanRepository.save(SubscriptionPlan.builder()
                .name("30-Day Monthly Unlimited Feaster")
                .description("Comprehensive 30-meal flexible pass for lunch or dinner. Unused meals carry over within 40 days.")
                .price(3499.0)
                .totalMeals(30)
                .validityDays(40)
                .mealType(MealType.BOTH)
                .store(annapurnaTiffins)
                .isActive(true)
                .build());

        SubscriptionPlan planDeluxe = subscriptionPlanRepository.save(SubscriptionPlan.builder()
                .name("30-Day Executive Deluxe All-Meals Pass")
                .description("Ultimate 60-meal twin package covering both lunch and dinner every day for an entire month.")
                .price(5999.0)
                .totalMeals(60)
                .validityDays(45)
                .mealType(MealType.BOTH)
                .store(annapurnaTiffins)
                .isActive(true)
                .build());

        // 5. Pre-Activate ALL 5 Subscription Passes for the demo Customer!
        LocalDate today = LocalDate.now();
        userSubscriptionRepository.saveAll(List.of(
                UserSubscription.builder().user(customer).plan(planTrial).remainingMeals(7).startDate(today).endDate(today.plusDays(10)).status(SubscriptionStatus.ACTIVE).build(),
                UserSubscription.builder().user(customer).plan(planLunch).remainingMeals(14).startDate(today.minusDays(1)).endDate(today.plusDays(19)).status(SubscriptionStatus.ACTIVE).build(),
                UserSubscription.builder().user(customer).plan(planDinner).remainingMeals(15).startDate(today).endDate(today.plusDays(20)).status(SubscriptionStatus.ACTIVE).build(),
                UserSubscription.builder().user(customer).plan(planMonthly).remainingMeals(29).startDate(today.minusDays(1)).endDate(today.plusDays(39)).status(SubscriptionStatus.ACTIVE).build(),
                UserSubscription.builder().user(customer).plan(planDeluxe).remainingMeals(60).startDate(today).endDate(today.plusDays(45)).status(SubscriptionStatus.ACTIVE).build()
        ));

        // 6. Initial Demo Order (Ready for delivery driver to test pick up & deliver)
        Order sampleOrder = Order.builder()
                .orderNumber("ORD-DEMO-1001")
                .customer(customer)
                .store(spiceSymphony)
                .itemsTotal(420.0)
                .deliveryFee(30.0)
                .tax(21.0)
                .totalAmount(471.0)
                .status(OrderStatus.READY_FOR_PICKUP)
                .paymentMethod(PaymentMethod.UPI)
                .paymentStatus(PaymentStatus.COMPLETED)
                .deliveryAddress("742 Evergreen Terrace, Springfield")
                .deliveryLatitude(12.9716)
                .deliveryLongitude(77.5946)
                .currentLatitude(12.9725)
                .currentLongitude(77.5960)
                .deliveryOtp("8492")
                .specialInstructions("Please ring the bell twice")
                .build();

        OrderItem item1 = OrderItem.builder()
                .order(sampleOrder)
                .item(dailyThali)
                .itemName("Hyderabadi Chicken Dum Biryani")
                .price(340.0)
                .quantity(1)
                .build();

        OrderItem item2 = OrderItem.builder()
                .order(sampleOrder)
                .item(dailyThali)
                .itemName("Butter Garlic Naan (2 pcs)")
                .price(80.0)
                .quantity(1)
                .build();

        sampleOrder.setOrderItems(List.of(item1, item2));
        orderRepository.save(sampleOrder);

        // 7. Live In-Transit Order with real-time GPS breadcrumb trail for instant radar map demo!
        Order liveOrder = Order.builder()
                .orderNumber("ORD-LIVE-1002")
                .customer(customer)
                .store(annapurnaTiffins)
                .deliveryPartner(deliveryPartner)
                .itemsTotal(270.0)
                .deliveryFee(30.0)
                .tax(13.5)
                .totalAmount(313.5)
                .status(OrderStatus.OUT_FOR_DELIVERY)
                .paymentMethod(PaymentMethod.UPI)
                .paymentStatus(PaymentStatus.COMPLETED)
                .deliveryAddress("742 Evergreen Terrace, Springfield")
                .deliveryLatitude(12.9716)
                .deliveryLongitude(77.5946)
                .currentLatitude(12.9713)
                .currentLongitude(77.5958)
                .deliveryOtp("4829")
                .specialInstructions("Call upon arrival at main gate")
                .build();

        OrderItem liveItem1 = OrderItem.builder()
                .order(liveOrder)
                .item(dailyThali)
                .itemName("Daily Executive Homestyle Lunch Thali")
                .price(150.0)
                .quantity(1)
                .build();

        OrderItem liveItem2 = OrderItem.builder()
                .order(liveOrder)
                .item(dailyThali)
                .itemName("Mysore Masala Dosa")
                .price(120.0)
                .quantity(1)
                .build();

        liveOrder.setOrderItems(List.of(liveItem1, liveItem2));
        Order savedLiveOrder = orderRepository.save(liveOrder);

        locationHistoryRepository.saveAll(List.of(
                new CourierLocationHistory(savedLiveOrder, deliveryPartner, 12.9710, 77.5970, 18.0, 275.0),
                new CourierLocationHistory(savedLiveOrder, deliveryPartner, 12.9711, 77.5964, 22.5, 280.0),
                new CourierLocationHistory(savedLiveOrder, deliveryPartner, 12.9713, 77.5958, 24.0, 285.0)
        ));

        System.out.println(">>> Demo data seed completed successfully with all passes activated and complete catalog!");
    }

    private void topUpMissingCatalogAndPasses() {
        try {
            User customer = userRepository.findByEmail("customer@demo.com").orElse(null);
            if (customer == null) return;

            List<SubscriptionPlan> activePlans = subscriptionPlanRepository.findByIsActiveTrue();
            List<UserSubscription> customerSubs = userSubscriptionRepository.findByUserIdOrderByCreatedAtDesc(customer.getId());

            LocalDate today = LocalDate.now();
            for (SubscriptionPlan plan : activePlans) {
                boolean hasActive = customerSubs.stream()
                        .anyMatch(s -> s.getPlan().getId().equals(plan.getId()) && s.getStatus() == SubscriptionStatus.ACTIVE);

                if (!hasActive) {
                    userSubscriptionRepository.save(UserSubscription.builder()
                            .user(customer)
                            .plan(plan)
                            .remainingMeals(plan.getTotalMeals())
                            .startDate(today)
                            .endDate(today.plusDays(plan.getValidityDays()))
                            .status(SubscriptionStatus.ACTIVE)
                            .build());
                    System.out.println(">>> Activated pass for customer: " + plan.getName());
                }
            }
        } catch (Exception e) {
            System.err.println("Notice on top-up: " + e.getMessage());
        }
    }
}
