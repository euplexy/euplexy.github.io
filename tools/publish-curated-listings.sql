-- One-time publication of the curated catalogue.
-- Prices remain unset until the store owner confirms selling prices.
update public.products set active=true, description=case
when category='perfumes' then '## Overview'||chr(10)||name||' is a fragrance in the Euplexy perfume collection.'||chr(10)||chr(10)||'## Fragrance details'||chr(10)||'Explore the scent profile and bottle size before choosing your fragrance.'
when category='shoes' then '## Overview'||chr(10)||name||' is part of the Euplexy footwear collection.'||chr(10)||chr(10)||'## Fit and styling'||chr(10)||'Check the style and sizing information for your preferred fit.'
else '## Overview'||chr(10)||name||' is part of the Euplexy clothing collection.'||chr(10)||chr(10)||'## Fit and styling'||chr(10)||'Pair with your everyday wardrobe. Check measurements and care information before selecting a size.' end
where image ~ '^https://euplexy[.]github[.]io/public/catalog/curated/[0-9]+[.]webp$'
  and active=false and price=0 and description like '%before publishing.%';
