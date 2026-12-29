-- Folio, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists folio;
grant usage on schema folio to anon, authenticated, service_role;

create table folio.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_en text not null,
  title_ar text not null,
  author_en text not null,
  author_ar text not null,
  genre text not null check (genre in ('novels', 'mystery', 'science', 'history', 'cooking', 'children')),
  price integer not null check (price > 0),
  pages smallint not null,
  year smallint not null,
  stock integer not null default 0 check (stock >= 0),
  -- The drawing on the cover, and the colours it is printed in.
  art text not null,
  colours text[] not null,
  spine smallint not null,
  blurb_en text not null,
  blurb_ar text not null,
  opening_en text not null,
  opening_ar text not null,
  -- What someone who works here wrote on a card under it.
  note_en text,
  note_ar text,
  place smallint not null
);
create table folio.bag_items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  book_id uuid not null references folio.books (id) on delete cascade,
  quantity smallint not null default 1 check (quantity between 1 and 9),
  added_at timestamptz not null default clock_timestamp(),
  primary key (user_id, book_id)
);
create table folio.saved (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  book_id uuid not null references folio.books (id) on delete cascade,
  saved_at timestamptz not null default clock_timestamp(),
  primary key (user_id, book_id)
);
create table folio.orders (
  id uuid primary key default gen_random_uuid(),
  number integer generated always as identity (start with 3104) unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (char_length(phone) between 5 and 30),
  address text not null check (char_length(address) between 1 and 200),
  city text not null check (char_length(city) between 1 and 80),
  -- Written on a card and tucked inside.
  card text not null default '' check (char_length(card) <= 200),
  subtotal integer not null,
  delivery integer not null,
  total integer not null,
  placed_at timestamptz not null default clock_timestamp()
);
create table folio.order_items (
  order_id uuid not null references folio.orders (id) on delete cascade,
  book_id uuid not null references folio.books (id),
  quantity smallint not null,
  -- The price on the day.
  price integer not null,
  primary key (order_id, book_id)
);
create index bag_items_book_idx on folio.bag_items (book_id);
create index saved_book_idx on folio.saved (book_id);
create index orders_user_idx on folio.orders (user_id, placed_at desc);
create index order_items_book_idx on folio.order_items (book_id);

alter table folio.books enable row level security;
alter table folio.bag_items enable row level security;
alter table folio.saved enable row level security;
alter table folio.orders enable row level security;
alter table folio.order_items enable row level security;
grant select on folio.books to anon, authenticated;
grant select, delete, insert (book_id, quantity), update (quantity) on folio.bag_items to authenticated;
grant select, delete, insert (book_id) on folio.saved to authenticated;
grant select on folio.orders, folio.order_items to authenticated;
grant all on all tables in schema folio to service_role;
create policy "Anyone can browse" on folio.books for select to anon, authenticated using (true);
create policy "People have their own bag" on folio.bag_items for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "People have their own list" on folio.saved for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "People see their orders" on folio.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "People see what they ordered" on folio.order_items for select to authenticated
  using (exists (select 1 from folio.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- One more copy of a book in the bag, up to nine.
create function folio.add_to_bag(book uuid) returns void
language sql security invoker set search_path = '' as $$
  insert into folio.bag_items (book_id) values (book)
  on conflict (user_id, book_id) do update set quantity = least(folio.bag_items.quantity + 1, 9);
$$;

-- The bag becomes an order. Prices and stock are read here, never taken from the page.
create function folio.place_order(name text, phone text, address text, city text, card text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  made folio.orders;
  cost integer;
  fee integer;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if (select count(*) from folio.orders o where o.user_id = me and o.placed_at > now() - interval '1 day') >= 20 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  -- Always in the same order, so that two people buying the same books can't block each other.
  perform 1 from folio.books b where b.id in (select i.book_id from folio.bag_items i where i.user_id = me) order by b.id for update;
  if exists (select 1 from folio.bag_items i join folio.books b on b.id = i.book_id where i.user_id = me and i.quantity > b.stock) then
    raise exception 'sold_out' using errcode = 'P0001';
  end if;
  select sum(i.quantity * b.price) into cost from folio.bag_items i join folio.books b on b.id = i.book_id where i.user_id = me;
  if cost is null then raise exception 'empty_bag' using errcode = 'P0001'; end if;
  fee := case when cost >= 4000 then 0 else 390 end;
  insert into folio.orders (user_id, name, phone, address, city, card, subtotal, delivery, total)
  values (me, btrim(place_order.name), btrim(place_order.phone), btrim(place_order.address), btrim(place_order.city), btrim(place_order.card), cost, fee, cost + fee)
  returning * into made;
  insert into folio.order_items (order_id, book_id, quantity, price)
  select made.id, b.id, i.quantity, b.price from folio.bag_items i join folio.books b on b.id = i.book_id where i.user_id = me;
  update folio.books b set stock = b.stock - i.quantity from folio.bag_items i where i.user_id = me and i.book_id = b.id;
  delete from folio.bag_items i where i.user_id = me;
  return made.number;
end $$;
revoke execute on all functions in schema folio from public, anon;
grant execute on function folio.add_to_bag(uuid), folio.place_order(text, text, text, text, text) to authenticated;

insert into folio.books
  (slug, title_en, title_ar, author_en, author_ar, genre, price, pages, year, stock, art, colours, spine, blurb_en, blurb_ar, opening_en, opening_ar, note_en, note_ar, place)
values
  ('the-lighthouse-keepers-ledger', 'The Lighthouse Keeper’s Ledger', 'دفتر حارس المنارة', 'Tomas Reyk', 'توماس ريك', 'novels', 1650, 312, 2021, 9, 'lighthouse', '{#0f3d5e,#ffb627,#f5f0e1,#e8452c}', 38, 'For forty years Aron wrote down every ship that passed. When one of them comes back, eleven years after it sank, he is the only one with proof.', 'أربعين سنة وآرون بيكتب كل سفينة تعدي. ولما ترجع واحدة منهم بعد ما غرقت بحداشر سنة، هو الوحيد اللي معاه الدليل.', 'The ledger had a rule, and the rule was that nothing went in it that Aron had not seen with his own eyes. On the night of the third, therefore, he wrote only this: a ship, no lights, from the wrong direction.', 'كان للدفتر قاعدة: ما يتكتبش فيه غير اللي آرون شافه بعينيه. عشان كده، ليلة تلاتة في الشهر، كتب جملة واحدة: سفينة، من غير نور، جاية من الاتجاه الغلط.', 'Read it in one sitting, missed my stop twice.', 'خلصته في قعدة واحدة، وفاتتني محطتي مرتين.', 1),
  ('salt-and-iron', 'Salt and Iron', 'ملح وحديد', 'Idris Vale', 'إدريس فايل', 'novels', 1450, 268, 2019, 14, 'waves', '{#e8452c,#ffd13b,#14213d,#f7d9c4}', 44, 'Two brothers inherit a shipyard, a debt, and a boat nobody ordered. A novel about building something before you know what it is for.', 'أخين ورثوا ورشة مراكب، ودين، ومركب محدش طلبها. رواية عن إنك تبني حاجة قبل ما تعرف هي لإيه.', 'Our father left us three things and explained none of them. My brother took the keys. I took the drawings. The boat, being too big for either of us, stayed where it was.', 'أبونا ساب لنا تلات حاجات وما شرحش ولا واحدة. أخويا خد المفاتيح، وأنا خدت الرسومات. والمركب، عشان أكبر مننا إحنا الاتنين، فضلت مكانها.', null, null, 2),
  ('a-room-with-no-corners', 'A Room With No Corners', 'غرفة بلا أركان', 'Emil Sardar', 'إميل سردار', 'novels', 1550, 224, 2023, 6, 'spiral', '{#6c3fc5,#ffd13b,#f3e9ff,#14213d}', 30, 'An architect wakes up in a house he designed as a student and never built. Every door still opens onto the wrong year.', 'مهندس معماري صحي في بيت صممه وهو طالب وعمره ما اتبنى. وكل باب لسه بيفتح على السنة الغلط.', 'He recognised the staircase first, because he had lost marks for it. Nobody could climb that, his professor had said, and here he was, halfway up.', 'أول حاجة عرفها كانت السلم، عشان خسر فيه درجات. محدش هيعرف يطلع ده، قال له أستاذه، وأهو في نصه.', 'Strange in the best way. Give it thirty pages.', 'غريب بأحلى معنى. اديله تلاتين صفحة بس.', 3),
  ('the-last-tram-home', 'The Last Tram Home', 'آخر ترام للبيت', 'Karim Nassar', 'كريم نصار', 'novels', 1290, 198, 2020, 21, 'tram', '{#12805c,#f5f0e1,#ffb627,#14213d}', 26, 'Nine passengers, one route, one night when the tram does not stop. Told stop by stop, by whoever is closest to the door.', 'تسع ركاب، وخط واحد، وليلة الترام فيها ما بيقفش. الحكاية بتتقال محطة محطة، على لسان أقرب واحد للباب.', 'The driver swore afterwards that he had pulled the brake at Garden Street. We believed him. All nine of us had felt it, and all nine of us had watched Garden Street go by.', 'السواق حلف بعد كده إنه شد الفرامل عند شارع الجنينة. وصدقناه. إحنا التسعة حسينا بيها، وإحنا التسعة شفنا شارع الجنينة وهو بيعدي.', null, null, 4),
  ('eleven-ways-to-fold-a-map', 'Eleven Ways to Fold a Map', 'حداشر طريقة لطي خريطة', 'Jonas Brandt', 'يوناس برانت', 'novels', 1750, 356, 2024, 11, 'map', '{#ffd13b,#1f3fd6,#e8452c,#ffffff}', 42, 'A postman with no sense of direction, a town that keeps renaming its streets, and a parcel that has to arrive by Friday.', 'ساعي بريد مالوش في الاتجاهات، وبلد كل شوية تغيّر أسامي شوارعها، وطرد لازم يوصل قبل الجمعة.', 'There are eleven ways to fold a map and ten of them are wrong. Lasse knew all ten.', 'فيه حداشر طريقة تطوي بيها خريطة، وعشرة منهم غلط. ولاسه كان عارف العشرة.', 'The funniest book in the shop, by some distance.', 'أظرف كتاب في المكتبة، وبفرق.', 5),
  ('murder-in-the-reading-room', 'Murder in the Reading Room', 'جريمة في قاعة القراءة', 'Hugo Pell', 'هوغو بيل', 'mystery', 1390, 288, 2018, 17, 'keyhole', '{#14213d,#e8452c,#ffd13b,#f4f6fb}', 34, 'Silence was the rule. So nobody can say when the professor stopped turning his pages, only that the clock says it was before four.', 'السكوت كان القانون. فمحدش يقدر يقول الأستاذ وقف يقلب الصفحات إمتى، غير إن الساعة بتقول قبل أربعة.', 'At five to four the librarian rang the bell, and forty-one readers closed their books. The forty-second did not, and at first we were merely annoyed.', 'أربعة إلا خمسة أمين المكتبة دق الجرس، وواحد وأربعين قارئ قفلوا كتبهم. التاني والأربعين لأ، وفي الأول اتضايقنا منه بس.', 'A proper locked room, played completely fair.', 'لغز أوضة مقفولة بجد، ولعبه نضيف.', 6),
  ('the-ninth-passenger', 'The Ninth Passenger', 'الراكب التاسع', 'Hugo Pell', 'هوغو بيل', 'mystery', 1390, 304, 2020, 8, 'train', '{#7a1f2b,#f7d9c4,#ffb627,#14213d}', 36, 'Eight tickets sold, nine cups on the tray. Inspector Marsh has until the mountain tunnel to count again.', 'تمن تذاكر اتباعت، وتسع فناجين على الصينية. والمفتش مارش قدامه لحد نفق الجبل يعد من تاني.', 'It was the steward who noticed the cup. He was a careful man, and he had poured eight.', 'المضيف هو اللي خد باله من الفنجان. كان راجل دقيق، وكان صابب تمانية.', null, null, 7),
  ('what-the-ferryman-knew', 'What the Ferryman Knew', 'اللي كان عارفه المعدّاوي', 'Samir Halabi', 'سمير حلبي', 'mystery', 1490, 276, 2022, 3, 'boat', '{#0e6a73,#bfe8e2,#ffd13b,#14213d}', 32, 'He carried everyone across the river that week. He just never said how many he carried back.', 'عدّى الناس كلها النهر الأسبوع ده. بس عمره ما قال رجّع كام واحد.', 'Ask a ferryman a question and he will look at the water. I asked mine three, and by the end I was looking at it too.', 'اسأل معدّاوي سؤال هيبص للمية. أنا سألته تلاتة، وفي الآخر بقيت ببص للمية زيه.', null, null, 8),
  ('a-short-history-of-the-dark', 'A Short History of the Dark', 'تاريخ قصير للضلمة', 'Dr. Noel Achterberg', 'د. نويل أختربرغ', 'science', 1890, 340, 2022, 12, 'moon', '{#14213d,#8ea4ff,#f4f6fb,#ffd13b}', 40, 'Before street lamps, night was a different country. How we lit it, what we lost, and which animals noticed first.', 'قبل عواميد النور، الليل كان بلد تانية. إزاي نوّرناه، وخسرنا إيه، ومين من الحيوانات لاحظ الأول.', 'Your great-great-grandfather could walk home by the light of the Milky Way. You have probably never seen it.', 'جد جدك كان يقدر يروّح ماشي على نور درب التبانة. وإنت غالبًا عمرك ما شفتها.', 'You will turn the lights off and go outside.', 'هتطفي النور وتخرج بره.', 9),
  ('small-machines', 'Small Machines', 'آلات صغيرة', 'Pavel Horak', 'بافل هوراك', 'science', 1590, 232, 2021, 16, 'gears', '{#ff7a2f,#14213d,#ffe3cf,#ffffff}', 28, 'The zip, the hinge, the ballpoint. Twenty inventions you have used today, taken apart and put back together.', 'السوستة، والمفصلة، والقلم الجاف. عشرين اختراع استخدمتهم النهارده، متفككين ومتركبين تاني.', 'Pick up a pen. At its tip is a ball of tungsten carbide, rounder than almost anything in nature, and you bought it for the price of a biscuit.', 'امسك قلم. في سنّه كورة تنجستن، مدوّرة أكتر من أي حاجة تقريبًا في الطبيعة، واشتريتها بتمن بسكوتة.', null, null, 10),
  ('the-patience-of-trees', 'The Patience of Trees', 'صبر الأشجار', 'Anton Lindqvist', 'أنتون لينكفيست', 'science', 1690, 296, 2019, 10, 'tree', '{#1d6b3c,#cfe8b4,#ffd13b,#0d3320}', 36, 'A forester follows one oak through four hundred years: droughts, wars, a road, and the squirrel that started it.', 'حارس غابة بيتتبع شجرة بلوط واحدة على مدى ربعمية سنة: جفاف، وحروب، وطريق، والسنجاب اللي بدأ الحكاية.', 'In the spring of 1621 a squirrel forgot where it had put something. This is a book about the consequences.', 'في ربيع 1621 سنجاب نسي حط حاجة فين. والكتاب ده عن اللي حصل بعدها.', 'The squirrel earns its place.', 'السنجاب يستاهل مكانه.', 11),
  ('night-sky-for-beginners', 'Night Sky for Beginners', 'سما الليل للمبتدئين', 'Omar Zahran', 'عمر زهران', 'science', 1350, 176, 2023, 25, 'stars', '{#241a5e,#ffd13b,#8ea4ff,#ffffff}', 24, 'Twelve months, twelve walks, no telescope. What to look for from a balcony, a field or a car park.', 'اتناشر شهر، واتناشر تمشية، ومن غير تلسكوب. تدور على إيه من بلكونة، أو غيط، أو جراج.', 'Go outside. Wait. That is most of astronomy, and you can already do it.', 'اخرج بره. استنى. ده معظم علم الفلك، وإنت بتعرف تعمله خلاص.', null, null, 12),
  ('the-road-of-paper', 'The Road of Paper', 'طريق الورق', 'Yusuf Demir', 'يوسف ديمير', 'history', 1990, 412, 2020, 7, 'scroll', '{#c98a1b,#14213d,#fff3d6,#e8452c}', 46, 'From a workshop in Samarkand to your desk: thirteen centuries of the thing you are holding.', 'من ورشة في سمرقند لحد مكتبك: تلتاشر قرن من الحاجة اللي في إيدك.', 'The secret of paper was worth a city, and for a while it cost one.', 'سر الورق كان يساوي مدينة، وفي وقت من الأوقات اتدفعت فيه مدينة.', null, null, 13),
  ('the-clockmakers-war', 'The Clockmakers’ War', 'حرب الساعاتية', 'Bernard Oakes', 'برنارد أوكس', 'history', 1850, 368, 2017, 5, 'clock', '{#7a5230,#ffe3b3,#14213d,#e8452c}', 42, 'Two towns, one river, and a hundred-year quarrel over what time it was. A true story, mostly told by bells.', 'بلدين، ونهر واحد، وخناقة مية سنة على الساعة كام. قصة حقيقية، أغلبها بتحكيه الأجراس.', 'On the east bank it was noon. On the west bank it was twelve minutes to. People had been hit for less.', 'على الضفة الشرقية كانت الضهر. وعلى الغربية اتناشر إلا اتناشر دقيقة. وفيه ناس اتضربت على أقل من كده.', 'You’ll never look at a town clock the same way.', 'مش هتبص لساعة ميدان بنفس الطريقة تاني.', 14),
  ('cities-under-cities', 'Cities Under Cities', 'مدن تحت المدن', 'Rafael Duarte', 'رافاييل دوارتي', 'history', 2100, 328, 2024, 13, 'layers', '{#e8452c,#ffb627,#0e6a73,#14213d}', 38, 'Dig a metro line and you will meet everyone who lived there before you. Seven capitals, cut open like cake.', 'احفر خط مترو وهتقابل كل اللي سكنوا قبلك. سبع عواصم، مقطوعين زي التورتة.', 'The drill stopped at eleven metres, because at eleven metres there was a kitchen.', 'الحفار وقف عند حداشر متر، عشان عند حداشر متر كان فيه مطبخ.', null, null, 15),
  ('bread-in-four-moves', 'Bread in Four Moves', 'عيش في أربع خطوات', 'Matteo Brun', 'ماتيو برون', 'cooking', 2250, 208, 2022, 18, 'bread', '{#ffb627,#7a3b10,#fff3d6,#e8452c}', 30, 'Mix, wait, shape, bake. One dough, forty loaves, and no machine you do not already own.', 'اخلط، استنى، شكّل، اخبز. عجينة واحدة، وأربعين رغيف، ومن غير أي ماكينة مش عندك.', 'Everything else in this book is a footnote to the word wait.', 'كل حاجة تانية في الكتاب ده هامش لكلمة استنى.', 'The page on waiting changed my weekends.', 'صفحة الاستنى غيّرت الويك إند بتاعي.', 16),
  ('one-pan-one-flame', 'One Pan, One Flame', 'طاسة واحدة ونار واحدة', 'Adel Mansour', 'عادل منصور', 'cooking', 1950, 192, 2023, 22, 'pan', '{#d7263d,#ffd13b,#14213d,#ffffff}', 28, 'Sixty dinners for a small kitchen, a short evening and someone who hates washing up.', 'ستين عشا لمطبخ صغير، وليلة قصيرة، وحد بيكره غسيل المواعين.', 'Heat the pan. No, more than that.', 'سخّن الطاسة. لأ، أكتر من كده.', null, null, 17),
  ('the-bear-who-kept-bees', 'The Bear Who Kept Bees', 'الدب اللي ربّى نحل', 'Finn Calloway', 'فين كالواي', 'children', 1190, 40, 2021, 30, 'bee', '{#ffd13b,#14213d,#ff9f1c,#ffffff}', 18, 'Bruno loves honey. The bees do not love Bruno. A picture book about asking first.', 'برونو بيحب العسل. والنحل مش بيحب برونو. كتاب مصوّر عن إننا نستأذن الأول.', 'Bruno had a very good plan. It had one step, and the step was: honey.', 'برونو كان عنده خطة ممتازة. فيها خطوة واحدة، والخطوة هي: عسل.', 'Requested nightly. By everyone.', 'مطلوب كل ليلة. من الكل.', 18),
  ('captain-of-the-bathtub', 'Captain of the Bathtub', 'قبطان البانيو', 'Finn Calloway', 'فين كالواي', 'children', 1090, 36, 2019, 19, 'whale', '{#1f9bd6,#ffffff,#ffd13b,#14213d}', 18, 'Every evening at seven the sea is exactly one bathtub wide. Mind the whale.', 'كل يوم الساعة سبعة البحر بيبقى عرضه بانيو واحد بالظبط. خد بالك من الحوت.', '‘Land!’ shouted the Captain. It was a sponge, but it had been a long voyage.', '«أرض!» صرخ القبطان. كانت سفنجة، بس الرحلة كانت طويلة.', null, null, 19),
  ('the-elephant-in-lift-four', 'The Elephant in Lift Four', 'الفيل اللي في الأسانسير الرابع', 'Milo Adeyemi', 'مايلو أدييمي', 'children', 1190, 44, 2024, 0, 'elephant', '{#ff8fa3,#14213d,#ffffff,#ffd13b}', 20, 'He is very sorry, and he is going to the ninth floor. How many can squeeze in?', 'هو آسف جدًا، وطالع الدور التاسع. كام واحد هيعرف يتزنق جنبه؟', 'Ding. The doors opened. ‘Going up?’ said the elephant.', 'تن. الباب اتفتح. «طالع؟» قال الفيل.', null, null, 20);
