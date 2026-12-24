import { UserRole } from "./auth-utils";

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  roles: UserRole[];
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Admin Studio",
    items: [
      {
        title: "Overview",
        href: "/admin/dashboard",
        icon: "LayoutDashboard",
        roles: ["ADMIN"],
      },
      {
        title: "Users & Roles",
        href: "/admin/dashboard/users",
        icon: "Users",
        roles: ["ADMIN"],
      },
      {
        title: "Landing Banners",
        href: "/admin/dashboard/banners",
        icon: "ImageIcon",
        roles: ["ADMIN"],
      },
      {
        title: "Categories",
        href: "/admin/dashboard/categories",
        icon: "Tags",
        roles: ["ADMIN"],
      },
      {
        title: "All Products",
        href: "/admin/dashboard/products",
        icon: "Package",
        roles: ["ADMIN"],
      },
      {
        title: "All Orders",
        href: "/admin/dashboard/orders",
        icon: "ShoppingBag",
        roles: ["ADMIN"],
      },
      {
        title: "Payments",
        href: "/admin/dashboard/payments",
        icon: "CreditCard",
        roles: ["ADMIN"],
      },
    ],
  },
  {
    title: "Seller Studio",
    items: [
      {
        title: "Overview",
        href: "/seller/dashboard",
        icon: "LayoutDashboard",
        roles: ["SELLER"],
      },
      {
        title: "Shop Storefront",
        href: "/seller/dashboard/storefront",
        icon: "Store",
        roles: ["SELLER"],
      },
      {
        title: "Shop Categories",
        href: "/seller/dashboard/categories",
        icon: "Tags",
        roles: ["SELLER"],
      },
      {
        title: "My Products",
        href: "/seller/dashboard/products",
        icon: "Package",
        roles: ["SELLER"],
      },
      {
        title: "Incoming Orders",
        href: "/seller/dashboard/orders",
        icon: "Truck",
        roles: ["SELLER"],
      },
    ],
  },
  {
    title: "Customer",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: "LayoutDashboard",
        roles: ["CUSTOMER"],
      },
      {
        title: "My Orders",
        href: "/dashboard/orders",
        icon: "ShoppingBag",
        roles: ["CUSTOMER"],
      },
      {
        title: "Saved Addresses",
        href: "/dashboard/addresses",
        icon: "MapPin",
        roles: ["CUSTOMER"],
      },
      {
        title: "Become a Seller",
        href: "/open-shop",
        icon: "Store",
        roles: ["CUSTOMER"],
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        title: "My Profile",
        href: "/my-profile",
        icon: "User",
        roles: ["ADMIN", "SELLER", "CUSTOMER"],
      },
      {
        title: "Browse Collections",
        href: "/products",
        icon: "Store",
        roles: ["ADMIN", "SELLER", "CUSTOMER"],
      },
      {
        title: "Back to Home",
        href: "/",
        icon: "Home",
        roles: ["ADMIN", "SELLER", "CUSTOMER"],
      },
    ],
  },
];

export const getNavItemsByRoles = (roles: UserRole[]): NavSection[] => {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) =>
      item.roles.some((role) => roles.includes(role)),
    ),
  })).filter((section) => section.items.length > 0);
};
