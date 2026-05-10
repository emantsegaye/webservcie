package com.inventory.backend.config;

import com.inventory.backend.entity.*;
import com.inventory.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final PurchaseRepository purchaseRepository;
    private final SaleRepository saleRepository;

    private static final List<String> ALL_PERMISSIONS = Arrays.asList(
        "view_dashboard", "manage_products", "manage_categories", "manage_suppliers",
        "manage_warehouses", "manage_customers", "manage_sales", "manage_purchases",
        "manage_users", "manage_roles", "manage_permissions"
    );

    @Override
    public void run(String... args) {
        seedRoles();
        seedUsers();
        seedCategories();
        seedSuppliers();
        seedWarehouses();
        seedProducts();
        seedCustomers();
        seedPurchases();
        seedSales();
    }

    private void seedRoles() {
        if (roleRepository.count() > 0) return;

        roleRepository.saveAll(List.of(
            Role.builder().name("Admin").description("Full system access").permissions(ALL_PERMISSIONS).build(),
            Role.builder().name("Manager").description("Manage inventory and sales").permissions(Arrays.asList(
                "view_dashboard", "manage_products", "manage_categories", "manage_suppliers",
                "manage_warehouses", "manage_customers", "manage_sales", "manage_purchases"
            )).build(),
            Role.builder().name("Sales Rep").description("Handle sales and customers").permissions(Arrays.asList(
                "view_dashboard", "manage_customers", "manage_sales"
            )).build(),
            Role.builder().name("Viewer").description("Read-only access").permissions(List.of("view_dashboard")).build()
        ));
        System.out.println("Roles seeded.");
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;

        Role admin = roleRepository.findByName("Admin").orElseThrow();
        Role manager = roleRepository.findByName("Manager").orElseThrow();
        Role salesRep = roleRepository.findByName("Sales Rep").orElseThrow();
        Role viewer = roleRepository.findByName("Viewer").orElseThrow();

        userRepository.saveAll(List.of(
            User.builder().name("Abebe Kebede").email("abebe@invenpro.com").role(admin).status(User.Status.Active).permissions(ALL_PERMISSIONS).build(),
            User.builder().name("Meron Tadesse").email("meron@invenpro.com").role(manager).status(User.Status.Active).permissions(manager.getPermissions()).build(),
            User.builder().name("Yonas Alemu").email("yonas@invenpro.com").role(salesRep).status(User.Status.Active).permissions(salesRep.getPermissions()).build(),
            User.builder().name("Tigist Bekele").email("tigist@invenpro.com").role(viewer).status(User.Status.Inactive).permissions(viewer.getPermissions()).build()
        ));
        System.out.println("Users seeded.");
    }

    private void seedCategories() {
        if (categoryRepository.count() > 0) return;

        categoryRepository.saveAll(List.of(
            Category.builder().name("Electronics").description("Electronic devices and accessories").build(),
            Category.builder().name("Furniture").description("Office and home furniture").build(),
            Category.builder().name("Stationery").description("Office supplies and stationery").build(),
            Category.builder().name("Clothing").description("Apparel and fashion items").build(),
            Category.builder().name("Food & Beverage").description("Consumable food products").build()
        ));
        System.out.println("Categories seeded.");
    }

    private void seedSuppliers() {
        if (supplierRepository.count() > 0) return;

        supplierRepository.saveAll(List.of(
            Supplier.builder().name("TechSource Ltd.").contact("John Smith").email("john@techsource.com").phone("+1 555-0101").address("123 Tech Ave, San Francisco, CA").status(Supplier.Status.Active).build(),
            Supplier.builder().name("Global Supplies Co.").contact("Sarah Lee").email("sarah@globalsupplies.com").phone("+1 555-0202").address("456 Market St, New York, NY").status(Supplier.Status.Active).build(),
            Supplier.builder().name("FurniWorld Inc.").contact("Mike Johnson").email("mike@furniworld.com").phone("+1 555-0303").address("789 Oak Blvd, Chicago, IL").status(Supplier.Status.Inactive).build(),
            Supplier.builder().name("OfficeMax Partners").contact("Emily Davis").email("emily@officemax.com").phone("+1 555-0404").address("321 Pine Rd, Austin, TX").status(Supplier.Status.Active).build(),
            Supplier.builder().name("QuickDeliver Co.").contact("Robert Brown").email("robert@quickdeliver.com").phone("+1 555-0505").address("654 Elm St, Seattle, WA").status(Supplier.Status.Active).build()
        ));
        System.out.println("Suppliers seeded.");
    }

    private void seedWarehouses() {
        if (warehouseRepository.count() > 0) return;

        warehouseRepository.saveAll(List.of(
            Warehouse.builder().name("Main Warehouse").location("San Francisco, CA").build(),
            Warehouse.builder().name("East Coast Hub").location("New York, NY").build(),
            Warehouse.builder().name("Central Storage").location("Chicago, IL").build(),
            Warehouse.builder().name("South Distribution").location("Austin, TX").build(),
            Warehouse.builder().name("West Pacific Depot").location("Seattle, WA").build()
        ));
        System.out.println("Warehouses seeded.");
    }

    private void seedProducts() {
        if (productRepository.count() > 0) return;

        Category electronics = categoryRepository.findAll().stream().filter(c -> c.getName().equals("Electronics")).findFirst().orElseThrow();
        Category furniture = categoryRepository.findAll().stream().filter(c -> c.getName().equals("Furniture")).findFirst().orElseThrow();
        Category stationery = categoryRepository.findAll().stream().filter(c -> c.getName().equals("Stationery")).findFirst().orElseThrow();

        productRepository.saveAll(List.of(
            Product.builder().name("Wireless Keyboard").category(electronics).build(),
            Product.builder().name("Office Chair").category(furniture).build(),
            Product.builder().name("USB-C Hub").category(electronics).build(),
            Product.builder().name("Notebook A5").category(stationery).build(),
            Product.builder().name("Standing Desk").category(furniture).build(),
            Product.builder().name("Mechanical Pencil").category(stationery).build(),
            Product.builder().name("Monitor 27\"").category(electronics).build()
        ));
        System.out.println("Products seeded.");
    }

    private void seedCustomers() {
        if (customerRepository.count() > 0) return;

        customerRepository.saveAll(List.of(
            Customer.builder().name("Alice Tesfaye").email("alice@email.com").phone("+251 911-001").address("Addis Ababa, Ethiopia").status(Customer.Status.Active).build(),
            Customer.builder().name("Bereket Haile").email("bereket@email.com").phone("+251 922-002").address("Dire Dawa, Ethiopia").status(Customer.Status.Active).build(),
            Customer.builder().name("Chaltu Girma").email("chaltu@email.com").phone("+251 933-003").address("Hawassa, Ethiopia").status(Customer.Status.Inactive).build(),
            Customer.builder().name("Dawit Mengistu").email("dawit@email.com").phone("+251 944-004").address("Bahir Dar, Ethiopia").status(Customer.Status.Active).build()
        ));
        System.out.println("Customers seeded.");
    }

    private void seedPurchases() {
        if (purchaseRepository.count() > 0) return;

        List<Product> products = productRepository.findAll();
        List<Supplier> suppliers = supplierRepository.findAll();
        List<Warehouse> warehouses = warehouseRepository.findAll();

        Product keyboard = products.stream().filter(p -> p.getName().equals("Wireless Keyboard")).findFirst().orElseThrow();
        Product chair = products.stream().filter(p -> p.getName().equals("Office Chair")).findFirst().orElseThrow();
        Product hub = products.stream().filter(p -> p.getName().equals("USB-C Hub")).findFirst().orElseThrow();
        Product notebook = products.stream().filter(p -> p.getName().equals("Notebook A5")).findFirst().orElseThrow();
        Product desk = products.stream().filter(p -> p.getName().equals("Standing Desk")).findFirst().orElseThrow();

        Supplier techSource = suppliers.stream().filter(s -> s.getName().equals("TechSource Ltd.")).findFirst().orElseThrow();
        Supplier furniWorld = suppliers.stream().filter(s -> s.getName().equals("FurniWorld Inc.")).findFirst().orElseThrow();
        Supplier officeMax = suppliers.stream().filter(s -> s.getName().equals("OfficeMax Partners")).findFirst().orElseThrow();

        Warehouse main = warehouses.stream().filter(w -> w.getName().equals("Main Warehouse")).findFirst().orElseThrow();
        Warehouse central = warehouses.stream().filter(w -> w.getName().equals("Central Storage")).findFirst().orElseThrow();
        Warehouse east = warehouses.stream().filter(w -> w.getName().equals("East Coast Hub")).findFirst().orElseThrow();
        Warehouse south = warehouses.stream().filter(w -> w.getName().equals("South Distribution")).findFirst().orElseThrow();

        purchaseRepository.saveAll(List.of(
            Purchase.builder().poNo("PO-001").product(keyboard).supplier(techSource).warehouse(main).unitPrice(new BigDecimal("49.99")).qty(142).total(new BigDecimal("7098.58")).date(LocalDate.of(2026, 3, 1)).build(),
            Purchase.builder().poNo("PO-002").product(chair).supplier(furniWorld).warehouse(central).unitPrice(new BigDecimal("299.00")).qty(23).total(new BigDecimal("6877.00")).date(LocalDate.of(2026, 3, 5)).build(),
            Purchase.builder().poNo("PO-003").product(hub).supplier(techSource).warehouse(main).unitPrice(new BigDecimal("34.99")).qty(50).total(new BigDecimal("1749.50")).date(LocalDate.of(2026, 3, 10)).build(),
            Purchase.builder().poNo("PO-004").product(notebook).supplier(officeMax).warehouse(east).unitPrice(new BigDecimal("4.99")).qty(500).total(new BigDecimal("2495.00")).date(LocalDate.of(2026, 3, 15)).build(),
            Purchase.builder().poNo("PO-005").product(desk).supplier(furniWorld).warehouse(south).unitPrice(new BigDecimal("549.00")).qty(8).total(new BigDecimal("4392.00")).date(LocalDate.of(2026, 3, 20)).build()
        ));
        System.out.println("Purchases seeded.");
    }

    private void seedSales() {
        if (saleRepository.count() > 0) return;

        List<Product> products = productRepository.findAll();
        List<Customer> customers = customerRepository.findAll();

        Product keyboard = products.stream().filter(p -> p.getName().equals("Wireless Keyboard")).findFirst().orElseThrow();
        Product monitor = products.stream().filter(p -> p.getName().contains("Monitor")).findFirst().orElseThrow();
        Product chair = products.stream().filter(p -> p.getName().equals("Office Chair")).findFirst().orElseThrow();
        Product notebook = products.stream().filter(p -> p.getName().equals("Notebook A5")).findFirst().orElseThrow();

        Customer alice = customers.stream().filter(c -> c.getName().equals("Alice Tesfaye")).findFirst().orElseThrow();
        Customer bereket = customers.stream().filter(c -> c.getName().equals("Bereket Haile")).findFirst().orElseThrow();
        Customer dawit = customers.stream().filter(c -> c.getName().equals("Dawit Mengistu")).findFirst().orElseThrow();

        saleRepository.saveAll(List.of(
            Sale.builder().invoiceNo("INV-001").customer(alice).product(keyboard).qty(2).unitPrice(new BigDecimal("49.99")).total(new BigDecimal("99.98")).date(LocalDate.of(2026, 4, 1)).build(),
            Sale.builder().invoiceNo("INV-002").customer(bereket).product(monitor).qty(1).unitPrice(new BigDecimal("399.00")).total(new BigDecimal("399.00")).date(LocalDate.of(2026, 4, 5)).build(),
            Sale.builder().invoiceNo("INV-003").customer(dawit).product(chair).qty(3).unitPrice(new BigDecimal("299.00")).total(new BigDecimal("897.00")).date(LocalDate.of(2026, 4, 10)).build(),
            Sale.builder().invoiceNo("INV-004").customer(alice).product(notebook).qty(10).unitPrice(new BigDecimal("4.99")).total(new BigDecimal("49.90")).date(LocalDate.of(2026, 4, 15)).build()
        ));
        System.out.println("Sales seeded.");
    }
}
