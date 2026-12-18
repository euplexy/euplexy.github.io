-- Preserve existing product edits and replace only matching reference photos.
with photos as (select * from jsonb_to_recordset($photos$[{"name":"Samsung Galaxy A17","color":"Gray","url":"https://euplexy.github.io/public/catalog/phone-colours/a17-gray.png"},{"name":"Samsung Galaxy A06","color":"Light Green","url":"https://euplexy.github.io/public/catalog/phone-colours/a06-light-green.png"},{"name":"Samsung Galaxy S10","color":"Prism Blue","url":"https://euplexy.github.io/public/catalog/phone-colours/s10-blue.png"},{"name":"Samsung Galaxy S10","color":"Flamingo Pink","url":"https://euplexy.github.io/public/catalog/phone-colours/s10-flamingo-pink.png"},{"name":"Samsung Galaxy S10","color":"Cardinal Red","url":"https://euplexy.github.io/public/catalog/phone-colours/s10-cardinal-red.png"}]$photos$::jsonb) as x(name text,color text,url text))
 , additions as (
 select p.id,jsonb_object_agg(f.color,f.url) as images,array_agg(f.color order by f.color) as colors
 from public.products p join photos f on p.name=f.name
 where p.category='phones' and p.subcategory='Samsung' and not(f.color=any(p.colors))
 group by p.id
)
update public.products p set colors=p.colors || a.colors,color_images=p.color_images || a.images,updated_at=now()
from additions a where p.id=a.id;
