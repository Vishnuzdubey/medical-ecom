from pathlib import Path

# Root = current directory (your existing expo folder)
ROOT = Path.cwd()

# Folders to create
folders = [
    "app",
    "app/(tabs)",
    "app/category",
    "app/product",
    "assets",
    "assets/images",
    "components",
    "constants",
    "data",
    "store",
    "types",
]

# Files to create
files = [
    # app/(tabs)
    "app/(tabs)/_layout.tsx",
    "app/(tabs)/account.tsx",
    "app/(tabs)/categories.tsx",
    "app/(tabs)/home.tsx",
    "app/(tabs)/orders.tsx",
    "app/(tabs)/quick.tsx",

    # app root
    "app/_layout.tsx",
    "app/+native-intent.tsx",
    "app/+not-found.tsx",
    "app/addresses.tsx",
    "app/cart.tsx",
    "app/checkout.tsx",
    "app/coupons.tsx",
    "app/index.tsx",
    "app/login.tsx",
    "app/notifications.tsx",
    "app/offers.tsx",
    "app/onboarding.tsx",
    "app/order-success.tsx",
    "app/order-tracking.tsx",
    "app/payment.tsx",
    "app/refer.tsx",
    "app/search.tsx",
    "app/wishlist.tsx",

    # components
    "components/IconTile.tsx",
    "components/ProductCard.tsx",
    "components/ui.tsx",

    # constants
    "constants/colors.ts",

    # data
    "data/catalog.ts",

    # store
    "store/StoreContext.tsx",

    # types
    "types/index.ts",

    # root files
    ".gitignore",
    "app.json",
    "babel.config.js",
    "bun.lock",
    "eslint.config.js",
    "metro.config.js",
    "package.json",
    "README.md",
    "tsconfig.json",
]


def create_structure():
    print(f"Creating project structure in:\n{ROOT}\n")

    # Create folders
    for folder in folders:
        path = ROOT / folder
        path.mkdir(parents=True, exist_ok=True)
        print(f"[DIR ] {folder}")

    # Create files
    for file in files:
        path = ROOT / file

        # Make sure parent folder exists
        path.parent.mkdir(parents=True, exist_ok=True)

        # Don't overwrite existing files
        if path.exists():
            print(f"[SKIP] {file} (already exists)")
        else:
            path.touch()
            print(f"[FILE] {file}")

    print("\n✅ Expo project structure created successfully!")


if __name__ == "__main__":
    create_structure()