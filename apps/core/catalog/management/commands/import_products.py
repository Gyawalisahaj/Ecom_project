import glob
import json
import os
import re
from decimal import Decimal
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Category, Brand, Product, ProductVariant
from media.models import ProductImage


KNOWN_BRANDS = [
    "Apple", "Asus", "Acer", "Lenovo", "Dell", "HP", "Samsung", "Sony", "NVIDIA",
    "MSI", "Logitech", "Razer", "Gigabyte", "Corsair", "Intel", "AMD", "Xiaomi",
    "OnePlus", "Google", "Nothing", "Huawei", "Keychron", "Bose", "JBL", "HyperX",
    "Baseus", "Belkin", "Beelink", "Digicom", "Redragon", "Fantech", "Rapoo"
]


def parse_price(raw_str: str) -> Decimal:
    if not raw_str or "inquire" in str(raw_str).lower():
        return Decimal("15000.00")

    # Match "Current price is: ₨ 169,800.00"
    m = re.search(r"Current price is:\s*₨?\s*([\d,]+(?:\.\d+)?)", raw_str)
    if m:
        cleaned = m.group(1).replace(",", "")
        try:
            return Decimal(cleaned)
        except Exception:
            pass

    # Match "₨ 2,600.00"
    m2 = re.search(r"₨\s*([\d,]+(?:\.\d+)?)", raw_str)
    if m2:
        cleaned = m2.group(1).replace(",", "")
        try:
            return Decimal(cleaned)
        except Exception:
            pass

    # Generic digit extraction
    digits = re.sub(r"[^\d.]", "", raw_str)
    try:
        val = Decimal(digits)
        return val if val > 0 else Decimal("9999.00")
    except Exception:
        return Decimal("9999.00")


def extract_brand(specs: dict, title: str) -> str:
    b = specs.get("Brand") or specs.get("brand") or specs.get("BRAND")
    if b and isinstance(b, str) and b.strip():
        return b.strip()[:60]

    title_clean = title.strip()
    for kb in KNOWN_BRANDS:
        if kb.lower() in title_clean.lower():
            return kb

    if title_clean:
        first_token = title_clean.split()[0]
        if len(first_token) >= 2:
            return first_token.title()[:60]

    return "Generic"


CATEGORY_MAP = {
    "accessories.json": "Accessories",
    "apple.json": "Apple",
    "desktops.json": "Desktops",
    "laptops.json": "Laptops",
    "smartphones.json": "Smartphones",
}


class Command(BaseCommand):
    help = "Imports all products from 5 JSON files in apps/search/data into Django database"

    def add_arguments(self, parser):
        parser.add_argument(
            "--data-dir",
            type=str,
            default=None,
            help="Path to apps/search/data directory",
        )

    def handle(self, *args, **options):
        data_dir = options.get("data_dir")
        if not data_dir:
            data_dir = Path(__file__).resolve().parents[4] / "search" / "data"
        else:
            data_dir = Path(data_dir)

        self.stdout.write(f"Looking for JSON files in: {data_dir}")

        json_files = sorted(glob.glob(str(data_dir / "*.json")))
        if not json_files:
            self.stderr.write(self.style.ERROR(f"No JSON files found in {data_dir}"))
            return

        total_created = 0
        total_updated = 0
        total_images = 0
        total_variants = 0

        for file_path in json_files:
            fname = os.path.basename(file_path)
            cat_name = CATEGORY_MAP.get(fname, "General")

            self.stdout.write(f"\nProcessing {fname} (Category: {cat_name})...")

            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    items = json.load(f)
            except Exception as e:
                self.stderr.write(self.style.ERROR(f"Error reading {file_path}: {e}"))
                continue

            if not isinstance(items, list):
                continue

            category, _ = Category.objects.get_or_create(
                name=cat_name,
                defaults={"description": f"All {cat_name} tech products and devices."}
            )

            for idx, raw in enumerate(items, start=1):
                title = (raw.get("title") or f"{cat_name} Product {idx}").strip()
                specs = raw.get("specifications") or {}
                brand_name = extract_brand(specs, title)
                price = parse_price(raw.get("price", ""))
                model_str = (raw.get("model") or "").strip()
                desc = (raw.get("full_description") or raw.get("highlight_description") or title).strip()

                brand, _ = Brand.objects.get_or_create(
                    name=brand_name
                )

                # Generate clean unique sku
                clean_sku = re.sub(r"[^A-Za-z0-9_-]", "", f"{cat_name[:3].upper()}-{idx:04d}-{model_str[:12]}")
                if len(clean_sku) < 5:
                    clean_sku = f"{cat_name[:3].upper()}-{idx:04d}-SKU"

                with transaction.atomic():
                    # Truncate title to 255 chars
                    safe_title = title[:255]

                    product, created = Product.objects.update_or_create(
                        name=safe_title,
                        category=category,
                        defaults={
                            "brand": brand,
                            "description": desc,
                            "base_price": price,
                            "specifications": specs,
                            "is_active": True,
                        }
                    )

                    if created:
                        total_created += 1
                    else:
                        total_updated += 1

                    # Create or update default variant
                    ProductVariant.objects.update_or_create(
                        product=product,
                        sku=clean_sku,
                        defaults={
                            "stock_quantity": 25,
                            "price_override": price,
                            "attributes": {
                                "model": model_str or "Standard",
                                "warranty": "1 Year Official",
                            }
                        }
                    )
                    total_variants += 1

                    # Attach image links
                    image_links = raw.get("image_links") or []
                    for img_order, img_url in enumerate(image_links[:5]):
                        if not img_url or len(img_url) > 500:
                            continue
                        ProductImage.objects.get_or_create(
                            product=product,
                            url=img_url,
                            defaults={
                                "alt_text": safe_title[:255],
                                "is_primary": (img_order == 0),
                                "display_order": img_order,
                            }
                        )
                        total_images += 1

            self.stdout.write(self.style.SUCCESS(f"  ✓ {fname} imported ({len(items)} items)"))

        self.stdout.write(
            self.style.SUCCESS(
                f"\n🎉 Import complete!\n"
                f"Products Created: {total_created}\n"
                f"Products Updated: {total_updated}\n"
                f"Variants Created: {total_variants}\n"
                f"Images Attached: {total_images}\n"
                f"Total Products in DB: {Product.objects.count()}"
            )
        )
