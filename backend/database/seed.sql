SET NAMES utf8mb4;

-- TEAM: verify every fact with reliable sources before the demo.
-- TEAM: have a Khmer speaker proofread every Khmer text before the demo.

USE cambodia_travel_guide;

DELETE FROM bookings;
DELETE FROM reviews;
DELETE FROM destinations;
DELETE FROM guides;
DELETE FROM provinces;

ALTER TABLE destinations AUTO_INCREMENT = 1;
ALTER TABLE reviews AUTO_INCREMENT = 1;
ALTER TABLE guides AUTO_INCREMENT = 1;
ALTER TABLE bookings AUTO_INCREMENT = 1;

INSERT INTO provinces (id, code, name, name_km, is_capital) VALUES
  (1, 'KH-1', 'Banteay Meanchey', 'បន្ទាយមានជ័យ', 0),
  (2, 'KH-2', 'Battambang', 'បាត់ដំបង', 0),
  (3, 'KH-3', 'Kampong Cham', 'កំពង់ចាម', 0),
  (4, 'KH-4', 'Kampong Chhnang', 'កំពង់ឆ្នាំង', 0),
  (5, 'KH-5', 'Kampong Speu', 'កំពង់ស្ពឺ', 0),
  (6, 'KH-6', 'Kampong Thom', 'កំពង់ធំ', 0),
  (7, 'KH-7', 'Kampot', 'កំពត', 0),
  (8, 'KH-8', 'Kandal', 'កណ្តាល', 0),
  (9, 'KH-9', 'Koh Kong', 'កោះកុង', 0),
  (10, 'KH-10', 'Kratie', 'ក្រចេះ', 0),
  (11, 'KH-11', 'Mondulkiri', 'មណ្ឌលគិរី', 0),
  (12, 'KH-12', 'Phnom Penh', 'ភ្នំពេញ', 1),
  (13, 'KH-13', 'Preah Vihear', 'ព្រះវិហារ', 0),
  (14, 'KH-14', 'Prey Veng', 'ព្រៃវែង', 0),
  (15, 'KH-15', 'Pursat', 'ពោធិ៍សាត់', 0),
  (16, 'KH-16', 'Ratanakiri', 'រតនគិរី', 0),
  (17, 'KH-17', 'Siem Reap', 'សៀមរាប', 0),
  (18, 'KH-18', 'Preah Sihanouk', 'ព្រះសីហនុ', 0),
  (19, 'KH-19', 'Stung Treng', 'ស្ទឹងត្រែង', 0),
  (20, 'KH-20', 'Svay Rieng', 'ស្វាយរៀង', 0),
  (21, 'KH-21', 'Takeo', 'តាកែវ', 0),
  (22, 'KH-22', 'Oddar Meanchey', 'ឧត្តរមានជ័យ', 0),
  (23, 'KH-23', 'Kep', 'កែប', 0),
  (24, 'KH-24', 'Pailin', 'ប៉ៃលិន', 0),
  (25, 'KH-25', 'Tboung Khmum', 'ត្បូងឃ្មុំ', 0);

CREATE TEMPORARY TABLE seed_destinations_tmp (
  name VARCHAR(150) NOT NULL,
  name_km VARCHAR(150) NOT NULL,
  province_id INT NOT NULL,
  category ENUM('temple','beach','mountain','waterfall','culture','nature','other') NOT NULL,
  image_url VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_destinations_tmp (name, name_km, province_id, category, image_url) VALUES
  ('Banteay Chhmar Temple', 'ប្រាសាទបន្ទាយឆ្មារ', 1, 'temple', 'images/banteay-chhmar-temple.jpg'),
  ('Ang Trapeang Thmor Crane Reserve', 'តំបន់អភិរក្សសត្វក្រៀលអាងត្រពាំងថ្ម', 1, 'nature', 'images/ang-trapeang-thmor-crane-reserve.jpg'),
  ('Phnom Sampov', 'ភ្នំសំពៅ', 2, 'mountain', 'images/phnom-sampov.jpg'),
  ('Phnom Banan', 'ភ្នំបាណន់', 2, 'temple', 'images/phnom-banan.jpg'),
  ('Wat Ek Phnom', 'វត្តឯកភ្នំ', 2, 'temple', 'images/wat-ek-phnom.jpg'),
  ('Wat Nokor', 'វត្តនគរបាជ័យ', 3, 'temple', 'images/wat-nokor.jpg'),
  ('Phnom Pros', 'ភ្នំប្រុស', 3, 'culture', 'images/phnom-pros.jpg'),
  ('Kampong Chhnang Floating Village', 'ភូមិបណ្តែតទឹកកំពង់ឆ្នាំង', 4, 'culture', 'images/kampong-chhnang-floating-village.jpg'),
  ('Kampong Chhnang Pottery Villages', 'ភូមិសិប្បកម្មឆ្នាំងកំពង់ឆ្នាំង', 4, 'culture', 'images/kampong-chhnang-pottery-villages.jpg'),
  ('Kirirom National Park', 'ឧទ្យានជាតិគិរីរម្យ', 5, 'nature', 'images/kirirom.jpg'),
  ('Phnom Aural', 'ភ្នំឱរ៉ាល់', 5, 'mountain', 'images/phnom-aural.jpg'),
  ('Sambor Prei Kuk', 'សំបូរព្រៃគុក', 6, 'temple', 'images/sambor-prei-kuk.jpg'),
  ('Phnom Santuk', 'ភ្នំសន្ទុក', 6, 'mountain', 'images/phnom-santuk.jpg'),
  ('Bokor National Park', 'ឧទ្យានជាតិបូកគោ', 7, 'mountain', 'images/bokor.jpg'),
  ('Kampot Old Town', 'ក្រុងចាស់កំពត', 7, 'culture', 'images/kampot-old-town.jpg'),
  ('Phnom Chhnork', 'ភ្នំឈ្ងោក', 7, 'nature', 'images/phnom-chhnork.jpg'),
  ('Phnom Oudong', 'ភ្នំឧដុង្គ', 8, 'temple', 'images/phnom-oudong.jpg'),
  ('Tatai Waterfall', 'ទឹកធ្លាក់តាតៃ', 9, 'waterfall', 'images/tatai-waterfall.jpg'),
  ('Peam Krasop Wildlife Sanctuary', 'ដែនជម្រកសត្វព្រៃពាមក្រសោប', 9, 'nature', 'images/peam-krasop-wildlife-sanctuary.jpg'),
  ('Kratie Irrawaddy Dolphins', 'សត្វផ្សោតទន្លេមេគង្គនៅក្រចេះ', 10, 'nature', 'images/kratie-dolphins.jpg'),
  ('Koh Trong Island', 'កោះទ្រង់', 10, 'nature', 'images/koh-trong-island.jpg'),
  ('Bou Sra Waterfall', 'ទឹកធ្លាក់ប៊ូស្រា', 11, 'waterfall', 'images/bou-sra.jpg'),
  ('Elephant Valley Project', 'គម្រោងជ្រលងដំរី', 11, 'nature', 'images/elephant-valley-project.jpg'),
  ('Royal Palace and Silver Pagoda', 'ព្រះបរមរាជវាំង និងវត្តព្រះកែវមរកត', 12, 'culture', 'images/royal-palace.jpg'),
  ('Tuol Sleng Genocide Museum', 'សារមន្ទីរឧក្រិដ្ឋកម្មប្រល័យពូជសាសន៍ទួលស្លែង', 12, 'culture', 'images/tuol-sleng.jpg'),
  ('Wat Phnom', 'វត្តភ្នំ', 12, 'temple', 'images/wat-phnom.jpg'),
  ('National Museum of Cambodia', 'សារមន្ទីរជាតិ', 12, 'culture', 'images/national-museum-of-cambodia.jpg'),
  ('Central Market', 'ផ្សារធំថ្មី', 12, 'culture', 'images/central-market.jpg'),
  ('Preah Vihear Temple', 'ប្រាសាទព្រះវិហារ', 13, 'temple', 'images/preah-vihear.jpg'),
  ('Koh Ker', 'កោះកេរ្តិ៍', 13, 'temple', 'images/koh-ker.jpg'),
  ('Ba Phnom', 'បាភ្នំ', 14, 'temple', 'images/ba-phnom.jpg'),
  ('Tsubasa Bridge at Neak Loeung', 'ស្ពានត្ស៊ូបាសានៅអ្នកលឿង', 14, 'other', 'images/tsubasa-bridge-at-neak-loeung.jpg'),
  ('Kampong Luong Floating Village', 'ភូមិបណ្តែតទឹកកំពង់លួង', 15, 'culture', 'images/kampong-luong-floating-village.jpg'),
  ('Cardamom Mountains', 'ជួរភ្នំក្រវាញ', 15, 'nature', 'images/cardamom-mountains.jpg'),
  ('Yeak Laom Lake', 'បឹងយក្សឡោម', 16, 'nature', 'images/yeak-laom.jpg'),
  ('Virachey National Park', 'ឧទ្យានជាតិវីរៈជ័យ', 16, 'nature', 'images/virachey-national-park.jpg'),
  ('Cha Ong Waterfall', 'ទឹកធ្លាក់ចាអ៊ុង', 16, 'waterfall', 'images/cha-ong-waterfall.jpg'),
  ('Angkor Wat', 'អង្គរវត្ត', 17, 'temple', 'images/angkor-wat.jpg'),
  ('Bayon Temple', 'ប្រាសាទបាយ័ន', 17, 'temple', 'images/bayon.jpg'),
  ('Ta Prohm', 'ប្រាសាទតាព្រហ្ម', 17, 'temple', 'images/ta-prohm.jpg'),
  ('Banteay Srei', 'ប្រាសាទបន្ទាយស្រី', 17, 'temple', 'images/banteay-srei.jpg'),
  ('Phnom Kulen National Park', 'ឧទ្យានជាតិភ្នំគូលែន', 17, 'waterfall', 'images/phnom-kulen.jpg'),
  ('Beng Mealea', 'ប្រាសាទបេងមាលា', 17, 'temple', 'images/beng-mealea.jpg'),
  ('Kampong Phluk Floating Village', 'ភូមិបណ្តែតទឹកកំពង់ភ្លុក', 17, 'culture', 'images/kampong-phluk-floating-village.jpg'),
  ('Otres Beach', 'ឆ្នេរអូរត្រេះ', 18, 'beach', 'images/otres-beach.jpg'),
  ('Koh Rong Samloem', 'កោះរ៉ុងសន្លឹម', 18, 'beach', 'images/koh-rong-samloem.jpg'),
  ('Ream National Park', 'ឧទ្យានជាតិរាម', 18, 'nature', 'images/ream-national-park.jpg'),
  ('Koh Rong', 'កោះរ៉ុង', 18, 'beach', 'images/koh-rong.jpg'),
  ('Preah Rumkel', 'ព្រះរំកិល', 19, 'nature', 'images/preah-rumkel.jpg'),
  ('Anlung Cheuteal Dolphin Pool', 'អន្លង់ជ្រោយតាល', 19, 'nature', 'images/anlung-cheuteal-dolphin-pool.jpg'),
  ('Bavet Border Crossing', 'ច្រកព្រំដែនបាវិត', 20, 'culture', 'images/bavet-border-crossing.jpg'),
  ('Chi Phu Countryside', 'ជនបទជីភូ', 20, 'nature', 'images/chi-phu-countryside.jpg'),
  ('Phnom Da', 'ភ្នំដា', 21, 'temple', 'images/phnom-da.jpg'),
  ('Tonle Bati', 'ទន្លេបាទី', 21, 'temple', 'images/tonle-bati.jpg'),
  ('Anlong Veng', 'អន្លង់វែង', 22, 'culture', 'images/anlong-veng.jpg'),
  ('Ta Mok''s House', 'ផ្ទះតាម៉ុក', 22, 'culture', 'images/ta-moks-house.jpg'),
  ('Kep National Park', 'ឧទ្យានជាតិកែប', 23, 'nature', 'images/kep-national-park.jpg'),
  ('Kep Crab Market', 'ផ្សារក្តាមកែប', 23, 'culture', 'images/kep-crab-market.jpg'),
  ('Koh Tonsay Rabbit Island', 'កោះទន្សាយ', 23, 'beach', 'images/koh-tonsay-rabbit-island.jpg'),
  ('Phnom Yat', 'ភ្នំយ៉ាត', 24, 'mountain', 'images/phnom-yat.jpg'),
  ('Pailin Gem Market', 'ផ្សារត្បូងប៉ៃលិន', 24, 'culture', 'images/pailin-gem-market.jpg'),
  ('Memot Prehistoric Earthworks', 'រណ្តៅដីបុរេប្រវត្តិសាស្ត្រមេមត់', 25, 'culture', 'images/memot-prehistoric-earthworks.jpg'),
  ('Chup Rubber Plantations', 'ចម្ការកៅស៊ូជប់', 25, 'nature', 'images/chup-rubber-plantations.jpg');

INSERT INTO destinations
  (name, name_km, province_id, category, description, description_km, image_url, map_url)
SELECT
  d.name,
  d.name_km,
  d.province_id,
  d.category,
  CASE d.name
    WHEN 'Anlong Veng' THEN 'Anlong Veng was the final Khmer Rouge stronghold and remained under its control until 1998. Sites in the area help visitors learn about Cambodia''s recent history. Please approach these places with care and respect.'
    WHEN 'Ta Mok''s House' THEN 'Ta Mok''s house stands beside the reservoir in Anlong Veng. The site is connected with Cambodia''s recent history. Visitors should approach it thoughtfully and respect the local community.'
    WHEN 'Ba Phnom' THEN 'Ba Phnom is a low hill associated with the Funan period. Pre-Angkorian remains and shrines are found in the area, and some shrines remain in use. Visitors should respect worshippers and local customs.'
    WHEN 'Tsubasa Bridge at Neak Loeung' THEN 'The Tsubasa Bridge crosses the Mekong at Neak Loeung. It replaced the former ferry crossing and opened in 2015. Visitors can view the river landscape from nearby public areas.'
    WHEN 'Bavet Border Crossing' THEN 'Bavet is a main land gateway between Phnom Penh and Ho Chi Minh City. The town is shaped by border trade and cross-border travel. Check current crossing requirements before making travel plans.'
    WHEN 'Chi Phu Countryside' THEN 'Chi Phu and the surrounding countryside reflect agriculture near the Mekong delta edge. Rice fields, fish ponds, and sugar palms shape the rural landscape. Visitors should respect local communities and private property.'
    WHEN 'Memot Prehistoric Earthworks' THEN 'Memot is known for large circular prehistoric earthworks in the local red soil. The archaeological features are not heavily developed for visitors. Follow local guidance and avoid disturbing the earthworks.'
    WHEN 'Chup Rubber Plantations' THEN 'The Chup area is known for its rubber plantations east of the Mekong. Rows of rubber trees shape the landscape, and tapping can be seen in the early morning. Please respect workers and private property.'
    WHEN 'Preah Rumkel' THEN 'Preah Rumkel is a community-based ecotourism village in Stung Treng Province. The village offers homestays and a base for exploring nearby river channels. Follow community guidance and respect local life.'
    WHEN 'Anlung Cheuteal Dolphin Pool' THEN 'The Anlung Cheuteal pool near Preah Rumkel is a place where Mekong Irrawaddy dolphins may be seen. Sightings are not guaranteed, so observe quietly and follow local conservation guidance. The pool is part of Stung Treng''s river landscape.'
    ELSE CASE d.category
      WHEN 'temple' THEN CONCAT('This temple destination is in ', p.name, ', Cambodia. Visitors can explore its architecture and surroundings. Please respect worshippers and follow local site guidance.')
      WHEN 'beach' THEN CONCAT('This beach destination is in ', p.name, ', Cambodia. Visitors can enjoy the shoreline and nearby scenery. Please follow local safety advice and respect the coast.')
      WHEN 'mountain' THEN CONCAT('This mountain destination is in ', p.name, ', Cambodia. Its landscape offers a chance to experience the local natural setting. Please stay on permitted paths and follow local guidance.')
      WHEN 'waterfall' THEN CONCAT('This waterfall destination is in ', p.name, ', Cambodia. Visitors can enjoy the water and surrounding landscape. Please follow local safety advice and protect the natural area.')
      WHEN 'culture' THEN CONCAT('This cultural destination is in ', p.name, ', Cambodia. Visitors can learn about local heritage and community life. Please be considerate of residents and follow site guidance.')
      WHEN 'nature' THEN CONCAT('This nature destination is in ', p.name, ', Cambodia. It offers a chance to experience the local landscape and environment. Please follow community guidance and leave the surroundings undisturbed.')
      ELSE CONCAT('This place to visit is in ', p.name, ', Cambodia. Visitors can explore the destination and its local surroundings. Please respect community customs and follow local guidance.')
    END
  END,
  CASE d.name
    WHEN 'Anlong Veng' THEN 'អន្លង់វែងជាទីតាំងចុងក្រោយដែលខ្មែរក្រហមបានកាន់កាប់ រហូតដល់ឆ្នាំ ១៩៩៨។ ទីតាំងនានាក្នុងតំបន់នេះជួយឱ្យភ្ញៀវស្វែងយល់ពីប្រវត្តិសាស្ត្រថ្មីៗរបស់កម្ពុជា។ សូមទស្សនាដោយគិតគូរ និងគោរព។'
    WHEN 'Ta Mok''s House' THEN 'ផ្ទះតាម៉ុកស្ថិតនៅក្បែរអាងស្តុកទឹកក្នុងអន្លង់វែង។ ទីតាំងនេះពាក់ព័ន្ធនឹងប្រវត្តិសាស្ត្រថ្មីៗរបស់កម្ពុជា។ សូមស្វែងយល់ដោយយកចិត្តទុកដាក់ និងគោរពសហគមន៍ក្នុងតំបន់។'
    WHEN 'Ba Phnom' THEN 'បាភ្នំជាភ្នំទាបមួយដែលមានទំនាក់ទំនងនឹងសម័យហ្វូណន។ នៅតំបន់នេះមានសំណល់មុនសម័យអង្គរ និងទីសក្ការៈមួយចំនួនដែលនៅតែមានអ្នកគោរពបូជា។ សូមគោរពអ្នកគោរពបូជា និងទំនៀមទម្លាប់ក្នុងតំបន់។'
    WHEN 'Tsubasa Bridge at Neak Loeung' THEN 'ស្ពានត្ស៊ូបាសាឆ្លងកាត់ទន្លេមេគង្គនៅអ្នកលឿង។ ស្ពាននេះបានជំនួសការធ្វើដំណើរដោយសាឡាង និងបើកដំណើរការនៅឆ្នាំ ២០១៥។ ភ្ញៀវអាចមើលទេសភាពទន្លេពីតំបន់សាធារណៈក្បែរនោះ។'
    WHEN 'Bavet Border Crossing' THEN 'បាវិតជាច្រកផ្លូវគោកសំខាន់រវាងភ្នំពេញ និងទីក្រុងហូជីមិញ។ ជីវភាពទីក្រុងនេះពាក់ព័ន្ធនឹងពាណិជ្ជកម្មតាមព្រំដែន និងការធ្វើដំណើរឆ្លងប្រទេស។ សូមពិនិត្យលក្ខខណ្ឌច្រកព្រំដែនមុនរៀបចំដំណើរ។'
    WHEN 'Chi Phu Countryside' THEN 'ជីភូ និងតំបន់ជនបទជុំវិញបង្ហាញពីកសិកម្មនៅតំបន់ជិតដែនដីសណ្ដទន្លេមេគង្គ។ វាលស្រែ ស្រះត្រី និងដើមត្នោតជាផ្នែកមួយនៃទេសភាព។ សូមគោរពសហគមន៍ និងទ្រព្យសម្បត្តិឯកជន។'
    WHEN 'Memot Prehistoric Earthworks' THEN 'មេមត់ត្រូវបានគេស្គាល់ដោយសាររណ្តៅដីបុរេប្រវត្តិសាស្ត្ររាងមូលធំៗក្នុងដីពណ៌ក្រហម។ ទីតាំងបុរាណវិទ្យាទាំងនេះមិនទាន់មានការរៀបចំច្រើនសម្រាប់ភ្ញៀវទេសចរទេ។ សូមអនុវត្តតាមការណែនាំ និងកុំបំផ្លាញរណ្តៅដីទាំងនេះ។'
    WHEN 'Chup Rubber Plantations' THEN 'តំបន់ជប់ត្រូវបានគេស្គាល់ដោយសារចម្ការកៅស៊ូនៅខាងកើតទន្លេមេគង្គ។ ជួរដើមកៅស៊ូជាផ្នែកមួយនៃទេសភាព ហើយអាចឃើញការចៀរជ័រនៅពេលព្រឹកព្រលឹម។ សូមគោរពកម្មករ និងទ្រព្យសម្បត្តិឯកជន។'
    WHEN 'Preah Rumkel' THEN 'ព្រះរំកិលជាភូមិទេសចរណ៍អេកូសហគមន៍មួយក្នុងខេត្តស្ទឹងត្រែង។ ភូមិនេះមានសេវាស្នាក់នៅតាមផ្ទះប្រជាជន និងជាទីតាំងចាប់ផ្តើមសម្រាប់ស្វែងយល់ពីដងទន្លេក្បែរនោះ។ សូមអនុវត្តតាមការណែនាំរបស់សហគមន៍ និងគោរពជីវភាពក្នុងតំបន់។'
    WHEN 'Anlung Cheuteal Dolphin Pool' THEN 'អន្លង់ជ្រោយតាលនៅក្បែរព្រះរំកិលជាទីតាំងដែលអាចមានសត្វផ្សោតទន្លេមេគង្គ។ ការឃើញផ្សោតមិនអាចធានាបានទេ ដូច្នេះសូមសង្កេតដោយស្ងប់ស្ងាត់ និងអនុវត្តតាមការណែនាំអភិរក្សក្នុងតំបន់។ អន្លង់នេះស្ថិតក្នុងទេសភាពដងទន្លេនៃខេត្តស្ទឹងត្រែង។'
    ELSE CASE d.category
      WHEN 'temple' THEN CONCAT('នេះជាគោលដៅប្រាសាទមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចស្វែងយល់ពីស្ថាបត្យកម្ម និងតំបន់ជុំវិញ។ សូមគោរពអ្នកគោរពបូជា និងអនុវត្តតាមការណែនាំនៅទីតាំង។')
      WHEN 'beach' THEN CONCAT('នេះជាគោលដៅឆ្នេរមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចរីករាយជាមួយឆ្នេរ និងទេសភាពក្បែរនោះ។ សូមអនុវត្តតាមការណែនាំសុវត្ថិភាពក្នុងតំបន់ និងថែរក្សាឆ្នេរ។')
      WHEN 'mountain' THEN CONCAT('នេះជាគោលដៅភ្នំមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ទេសភាពនៅទីនេះផ្តល់ឱកាសឱ្យស្គាល់ធម្មជាតិក្នុងតំបន់។ សូមដើរតាមផ្លូវដែលអនុញ្ញាត និងអនុវត្តតាមការណែនាំ។')
      WHEN 'waterfall' THEN CONCAT('នេះជាគោលដៅទឹកធ្លាក់មួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចរីករាយជាមួយទឹក និងទេសភាពជុំវិញ។ សូមអនុវត្តតាមការណែនាំសុវត្ថិភាព និងថែរក្សាធម្មជាតិ។')
      WHEN 'culture' THEN CONCAT('នេះជាគោលដៅវប្បធម៌មួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចស្វែងយល់ពីបេតិកភណ្ឌក្នុងតំបន់ និងជីវិតសហគមន៍។ សូមគោរពប្រជាជនក្នុងតំបន់ និងអនុវត្តតាមការណែនាំ។')
      WHEN 'nature' THEN CONCAT('នេះជាគោលដៅធម្មជាតិមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ទីនេះផ្តល់ឱកាសឱ្យស្គាល់ទេសភាព និងបរិស្ថានក្នុងតំបន់។ សូមអនុវត្តតាមការណែនាំរបស់សហគមន៍ និងកុំបំផ្លាញធម្មជាតិ។')
      ELSE CONCAT('នេះជាកន្លែងទេសចរណ៍មួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចស្វែងយល់ពីទីតាំង និងតំបន់ជុំវិញ។ សូមគោរពទំនៀមទម្លាប់សហគមន៍ និងអនុវត្តតាមការណែនាំក្នុងតំបន់។')
    END
  END,
  d.image_url,
  CONCAT('https://www.google.com/maps/search/?api=1&query=', REPLACE(d.name, ' ', '+'))
FROM seed_destinations_tmp AS d
JOIN provinces AS p ON p.id = d.province_id;

DROP TEMPORARY TABLE seed_destinations_tmp;

-- Additional locations supplied by the team for the province destination lists.
CREATE TEMPORARY TABLE seed_extra_destinations_tmp (
  name VARCHAR(150) NOT NULL,
  name_km VARCHAR(150) NOT NULL,
  province_id INT NOT NULL,
  category ENUM('temple','beach','mountain','waterfall','culture','nature','other') NOT NULL,
  image_url VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO seed_extra_destinations_tmp (name, name_km, province_id, category) VALUES
  ('Koh Pich', 'កោះពេជ្រ', 12, 'culture'),
  ('Koh Norea', 'កោះនរា', 12, 'nature'),
  ('Koh Dach', 'កោះដាច់', 12, 'culture'),
  ('Phnom Penh Riverside Park', 'សួនច្បារមាត់ទន្លេ', 12, 'culture'),
  ('Wat Botum Park', 'សួនច្បារវត្តបទុម', 12, 'culture'),
  ('Independence Monument Park', 'សួនច្បារឯករាជ្យ', 12, 'culture'),
  ('Phnom Penh Safari', 'សួនសត្វភ្នំពេញសាហ្វារី', 12, 'other'),
  ('Garden City Water Park', 'សួនទឹកហ្គាឌិនស៊ីធី', 12, 'other'),
  ('Chroy Changvar Park', 'សួនច្បារជ្រោយចង្វារ', 12, 'nature'),
  ('Royal Palace Front Park', 'សួនច្បារមុខព្រះបរមរាជវាំង', 12, 'culture'),
  ('Kulen Waterfall', 'ទឹកធ្លាក់ភ្នំគូលែន', 17, 'waterfall'),
  ('Tonle Sap Lake', 'បឹងទន្លេសាប', 17, 'nature'),
  ('Phnom Bakheng', 'ភ្នំបាខែង', 17, 'temple'),
  ('Bamboo Train', 'រថភ្លើងឫស្សី', 2, 'culture'),
  ('Kamping Puoy Reservoir', 'អាងកំពីងពួយ', 2, 'nature'),
  ('Ou Chum Waterfall', 'ទឹកធ្លាក់អូរជាំ', 2, 'waterfall'),
  ('Sangker River', 'ស្ទឹងសង្កែ', 2, 'nature'),
  ('Phnom Slak', 'ភ្នំស្លឹក', 2, 'mountain'),
  ('Battambang Rice Fields', 'តំបន់វាលស្រែបាត់ដំបង', 2, 'nature'),
  ('Phnom Bak', 'ភ្នំបាក់', 1, 'mountain'),
  ('Phnom Chen Chang', 'ភ្នំចេនចាំង', 1, 'mountain'),
  ('Mongkol Borei Lake', 'បឹងមង្គលបូរី', 1, 'nature'),
  ('Srah Chik Area', 'តំបន់ស្រះជីក', 1, 'nature'),
  ('Banteay Meanchey Natural Forest', 'តំបន់ព្រៃធម្មជាតិ', 1, 'nature'),
  ('Serei Saophoan Countryside', 'តំបន់ជនបទសិរីសោភ័ណ', 1, 'nature'),
  ('Thma Puok Scenic Area', 'តំបន់ទេសភាពថ្មពួក', 1, 'nature'),
  ('Poipet Tourist Area', 'តំបន់ទេសចរណ៍ប៉ោយប៉ែត', 1, 'culture'),
  ('Phnom Khieu Waterfall', 'ទឹកធ្លាក់ភ្នំខៀវ', 24, 'waterfall'),
  ('Ou Tavao Waterfall', 'ទឹកធ្លាក់អូរតាវ៉ៅ', 24, 'waterfall'),
  ('Ou Tavao Resort', 'រមណីយដ្ឋានអូរតាវ៉ៅ', 24, 'nature'),
  ('Pailin Fruit Orchards', 'ចម្ការផ្លែឈើប៉ៃលិន', 24, 'nature'),
  ('Pailin Natural Mountain Area', 'តំបន់ភ្នំធម្មជាតិ', 24, 'mountain'),
  ('Pailin Forest Area', 'តំបន់ព្រៃឈើ', 24, 'nature'),
  ('Pailin Coffee Plantations', 'តំបន់ចម្ការកាហ្វេ', 24, 'nature'),
  ('Pailin Rural Scenery', 'តំបន់ទេសភាពជនបទ', 24, 'nature'),
  ('Pailin City Surroundings', 'តំបន់ជុំវិញក្រុងប៉ៃលិន', 24, 'nature'),
  ('Ta Moan Thom Temple', 'ប្រាសាទតាមាន់ធំ', 22, 'temple'),
  ('Ta Moan Toch Temple', 'ប្រាសាទតាមាន់តូច', 22, 'temple'),
  ('Ta Krabey Temple', 'ប្រាសាទតាក្របី', 22, 'temple'),
  ('Dangrek Mountains', 'ភ្នំដងរែក', 22, 'mountain'),
  ('O Smach Area', 'តំបន់អូរស្មាច់', 22, 'culture'),
  ('Anlong Veng Natural Forest', 'ព្រៃធម្មជាតិអន្លង់វែង', 22, 'nature'),
  ('Samraong Area', 'តំបន់សំរោង', 22, 'nature'),
  ('Oddar Meanchey Community Forests', 'តំបន់ព្រៃសហគមន៍', 22, 'nature'),
  ('Oddar Meanchey Rural Scenery', 'តំបន់ទេសភាពជនបទ', 22, 'nature'),
  ('Prasat Prang', 'ប្រាសាទប្រាង្គ', 13, 'temple'),
  ('Preah Khan of Kampong Svay', 'ប្រាសាទព្រះខ័នកំពង់ស្វាយ', 13, 'temple'),
  ('Tbeng Mountain', 'ភ្នំត្បែង', 13, 'mountain'),
  ('Tbeng Waterfall', 'ទឹកធ្លាក់ភ្នំត្បែង', 13, 'waterfall'),
  ('Preah Vihear Natural Forest', 'តំបន់ព្រៃធម្មជាតិ', 13, 'nature'),
  ('Preah Vihear Mountain Scenery', 'តំបន់ទេសភាពភ្នំ', 13, 'mountain'),
  ('Preah Vihear City Surroundings', 'តំបន់ជុំវិញក្រុងព្រះវិហារ', 13, 'nature'),
  ('Kuk Nokor Temple', 'ប្រាសាទគុកនគរ', 6, 'temple'),
  ('Tonle Sap Lake in Kampong Thom', 'បឹងទន្លេសាប', 6, 'nature'),
  ('Beoung Per Wildlife Sanctuary', 'តំបន់បឹងពែរ', 6, 'nature'),
  ('Stung Sen River', 'ស្ទឹងសែន', 6, 'nature'),
  ('Prasat Andet', 'ប្រាសាទអណ្ដែត', 6, 'temple'),
  ('Prasat Snueng', 'ប្រាសាទស្នឹង', 6, 'temple'),
  ('Kampong Thom Natural Forest', 'តំបន់ព្រៃធម្មជាតិ', 6, 'nature'),
  ('Kampong Thom Rice Fields', 'តំបន់ទេសភាពវាលស្រែ', 6, 'nature'),
  ('Chrak La Eang Waterfall', 'ទឹកធ្លាក់ច្រកល្អៀង', 15, 'waterfall'),
  ('Phnom 1500', 'ភ្នំ១៥០០', 15, 'mountain'),
  ('Phnom Khnang Phsa', 'ភ្នំខ្នងផ្សា', 15, 'mountain'),
  ('Thma Da Resort', 'រមណីយដ្ឋានថ្មដា', 15, 'nature'),
  ('Tonle Sap Lake in Pursat', 'បឹងទន្លេសាប', 15, 'nature'),
  ('Osom Area', 'តំបន់អូរសោម', 15, 'nature'),
  ('Pursat River', 'ស្ទឹងពោធិ៍សាត់', 15, 'nature'),
  ('Pursat Mountain Scenery', 'តំបន់ទេសភាពភ្នំ', 15, 'mountain'),
  ('Pursat Rural Tourism Area', 'តំបន់ទេសចរណ៍ជនបទ', 15, 'nature'),
  ('Koh Pen Island', 'កោះប៉ែន', 3, 'nature'),
  ('Koh Pen Bamboo Bridge', 'ស្ពានឫស្សីកោះប៉ែន', 3, 'other'),
  ('Phnom Srei', 'ភ្នំស្រី', 3, 'culture'),
  ('Teuk Chhar', 'ទឹកឆា', 3, 'waterfall'),
  ('French Watchtower', 'ប៉មយាមបារាំង', 3, 'culture'),
  ('Phnom Hanchey', 'ភ្នំហាន់ជ័យ', 3, 'mountain'),
  ('Kizuna Bridge', 'ស្ពានគីហ្សូណា', 3, 'other'),
  ('Mekong Riverside in Kampong Cham', 'មាត់ទន្លេមេគង្គ', 3, 'nature'),
  ('Kampong Cham Fruit Orchards', 'តំបន់ចម្ការផ្លែឈើ', 3, 'nature'),
  ('Kampong Cham Riverside Park', 'សួនច្បារមាត់ទន្លេ', 3, 'nature'),
  ('Phnom Neang Kong Rey', 'ភ្នំនាងកង្រី', 4, 'mountain'),
  ('Tonle Sap Lake in Kampong Chhnang', 'បឹងទន្លេសាប', 4, 'nature'),
  ('Kampong Leaeng Area', 'តំបន់កំពង់លែង', 4, 'nature'),
  ('Phnom Aram', 'ភ្នំអារ៉ាម', 4, 'mountain'),
  ('Wat Preah Theat', 'វត្តព្រះធាតុ', 4, 'temple'),
  ('Kampong Chhnang Riverside', 'តំបន់មាត់ទន្លេ', 4, 'nature'),
  ('Kampong Chhnang Fishing Communities', 'តំបន់សហគមន៍នេសាទ', 4, 'culture'),
  ('Kampong Chhnang Rice Fields', 'តំបន់វាលស្រែ', 4, 'nature'),
  ('Chambok Waterfall', 'ទឹកធ្លាក់ចំបក់', 5, 'waterfall'),
  ('Khnang Phsar Mountain', 'ភ្នំខ្នងពស់', 5, 'mountain'),
  ('Chambok Community Tourism Site', 'សហគមន៍ទេសចរណ៍ចំបក់', 5, 'nature'),
  ('Kirirom Pine Forest', 'តំបន់ព្រៃស្រល់', 5, 'nature'),
  ('Ou Mean Chey Waterfall', 'ទឹកធ្លាក់អូរមានជ័យ', 5, 'waterfall'),
  ('Aural Conservation Area', 'តំបន់អភិរក្សឱរ៉ាល់', 5, 'nature'),
  ('Kampong Speu Fruit Orchards', 'ចម្ការផ្លែឈើ', 5, 'nature'),
  ('Kampong Speu Mountain Scenery', 'តំបន់ទេសភាពភ្នំ', 5, 'mountain'),
  ('Koh Anlong Chen', 'កោះអន្លង់ចិន', 8, 'nature'),
  ('Bassac River Area', 'តំបន់ទន្លេបាសាក់', 8, 'nature'),
  ('Takhmao Riverside', 'តំបន់មាត់ទន្លេតាខ្មៅ', 8, 'nature'),
  ('Arey Ksat Area', 'តំបន់អរិយក្សត្រ', 8, 'nature'),
  ('Kandal Rural Scenery', 'តំបន់ទេសភាពជនបទ', 8, 'nature'),
  ('Koh Dach Silk Weaving Village', 'ភូមិតម្បាញសូត្រកោះដាច់', 8, 'culture'),
  ('Kandal Riverside Tourism Area', 'តំបន់ទេសចរណ៍តាមមាត់ទន្លេ', 8, 'nature'),
  ('Oudong Surroundings', 'តំបន់ជុំវិញឧដុង្គ', 8, 'nature'),
  ('Phnom Chisor', 'ភ្នំជីសូរ', 21, 'temple'),
  ('Bati Lake', 'បឹងទន្លេបាទី', 21, 'nature'),
  ('Ta Prohm Temple at Tonle Bati', 'ប្រាសាទតាព្រហ្មទន្លេបាទី', 21, 'temple'),
  ('Angkor Borei', 'អង្គរបុរី', 21, 'culture'),
  ('Boeung Snae', 'បឹងស្នេហ៍', 21, 'nature'),
  ('Phnom Den', 'ភ្នំដិន', 21, 'mountain'),
  ('Kirivong Area', 'តំបន់គិរីវង់', 21, 'nature'),
  ('Takeo Rice Fields', 'តំបន់វាលស្រែ', 21, 'nature'),
  ('Takeo Rural Scenery', 'តំបន់ទេសភាពជនបទ', 21, 'nature'),
  ('Boeung Snae in Prey Veng', 'បឹងស្នេហ៍', 14, 'nature'),
  ('Nokor Phnom Resort', 'រមណីយដ្ឋាននគរភ្នំ', 14, 'nature'),
  ('Mekong River in Prey Veng', 'តំបន់ទន្លេមេគង្គ', 14, 'nature'),
  ('Prey Veng Riverside', 'តំបន់មាត់ទន្លេ', 14, 'nature'),
  ('Prey Veng Rice Fields', 'តំបន់វាលស្រែ', 14, 'nature'),
  ('Prey Veng Natural Lakes', 'តំបន់បឹងធម្មជាតិ', 14, 'nature'),
  ('Prey Veng Fruit Orchards', 'តំបន់ចម្ការផ្លែឈើ', 14, 'nature'),
  ('Prey Veng Rural Tourism Area', 'តំបន់ទេសចរណ៍ជនបទ', 14, 'nature'),
  ('Prey Veng City Surroundings', 'តំបន់ជុំវិញក្រុងព្រៃវែង', 14, 'nature'),
  ('Boeung Snao', 'បឹងស្នោ', 20, 'nature'),
  ('Vaico River', 'ទន្លេវ៉ៃគោ', 20, 'nature'),
  ('Prey Valli Forest Area', 'តំបន់ព្រៃវល្លិ៍', 20, 'nature'),
  ('Svay Rieng Rice Fields', 'តំបន់វាលស្រែ', 20, 'nature'),
  ('Svay Rieng Natural Lakes', 'តំបន់បឹងធម្មជាតិ', 20, 'nature'),
  ('Svay Rieng Rural Scenery', 'តំបន់ទេសភាពជនបទ', 20, 'nature'),
  ('Svay Rieng Fruit Orchards', 'តំបន់ចម្ការផ្លែឈើ', 20, 'nature'),
  ('Svay Rieng City Surroundings', 'តំបន់ជុំវិញក្រុងស្វាយរៀង', 20, 'nature'),
  ('Svay Rieng Riverside', 'តំបន់មាត់ទន្លេ', 20, 'nature'),
  ('Bavet Countryside', 'តំបន់ជនបទបាវិត', 20, 'nature'),
  ('Mekong River in Tboung Khmum', 'ទន្លេមេគង្គ', 25, 'nature'),
  ('Tboung Khmum Fruit Orchards', 'តំបន់ចម្ការផ្លែឈើ', 25, 'nature'),
  ('Memot Area', 'តំបន់មេមត់', 25, 'nature'),
  ('Tboung Khmum Natural Forest', 'តំបន់ព្រៃធម្មជាតិ', 25, 'nature'),
  ('Tboung Khmum Riverside', 'តំបន់មាត់ទន្លេ', 25, 'nature'),
  ('Suong City', 'តំបន់ក្រុងសួង', 25, 'culture'),
  ('Tboung Khmum Natural Lakes', 'តំបន់បឹងធម្មជាតិ', 25, 'nature'),
  ('Tboung Khmum Rural Scenery', 'តំបន់ទេសភាពជនបទ', 25, 'nature'),
  ('Tboung Khmum Agricultural Community', 'តំបន់សហគមន៍កសិកម្ម', 25, 'culture'),
  ('Teuk Chhou Rapids', 'ទឹកឈូ', 7, 'waterfall'),
  ('Kampong Trach Cave', 'រូងភ្នំកំពង់ត្រាច', 7, 'nature'),
  ('Kampot Pepper Plantations', 'ចម្ការម្រេចកំពត', 7, 'nature'),
  ('Kampot Salt Fields', 'ស្រែអំបិល', 7, 'nature'),
  ('Kampot Riverside', 'មាត់ព្រែកកំពត', 7, 'nature'),
  ('Kampot City', 'ទីក្រុងកំពត', 7, 'culture'),
  ('Prek Tnaot Community', 'សហគមន៍ព្រែកត្នោត', 7, 'culture'),
  ('Kampot Rural Scenery', 'តំបន់ទេសភាពជនបទកំពត', 7, 'nature'),
  ('Kep Beach', 'ឆ្នេរកែប', 23, 'beach'),
  ('Phnom Voar', 'ភ្នំវល្លិ៍', 23, 'mountain'),
  ('Angkol Beach', 'ឆ្នេរអង្កោល', 23, 'beach'),
  ('Koh Po', 'កោះពោធិ៍', 23, 'nature'),
  ('Koh Meas', 'កោះមាស', 23, 'nature'),
  ('Kep Marine Area', 'តំបន់សមុទ្រកែប', 23, 'nature'),
  ('Kep Rural Scenery', 'តំបន់ទេសភាពជនបទកែប', 23, 'nature'),
  ('Ochheuteal Beach', 'ឆ្នេរអូរឈើទាល', 18, 'beach'),
  ('Independence Beach', 'ឆ្នេរឯករាជ្យ', 18, 'beach'),
  ('Sokha Beach', 'ឆ្នេរសុខា', 18, 'beach'),
  ('Koh Ta Kiev', 'កោះតាគៀវ', 18, 'beach'),
  ('Koh Russei', 'កោះឬស្សី', 18, 'beach'),
  ('Kbal Chhay Waterfall', 'ទឹកធ្លាក់ក្បាលឆាយ', 18, 'waterfall'),
  ('Areng Valley', 'តំបន់អារ៉ែង', 9, 'nature'),
  ('Koh Sdach', 'កោះស្តេច', 9, 'beach'),
  ('Koh Kong Krao', 'កោះកុងក្រៅ', 9, 'beach'),
  ('Thma Bang Waterfall', 'ទឹកធ្លាក់ថ្មបាំង', 9, 'waterfall'),
  ('White Sand Beach', 'ឆ្នេរខ្សាច់ស', 9, 'beach'),
  ('Cardamom Mountains in Koh Kong', 'ភ្នំក្រវាញ', 9, 'mountain'),
  ('Koh Kong Natural Forest', 'តំបន់ព្រៃធម្មជាតិ', 9, 'nature'),
  ('Koh Kong Riverfront', 'តំបន់មាត់ទន្លេកោះកុង', 9, 'nature'),
  ('Sea of Forest', 'សមុទ្រឈើ', 11, 'nature'),
  ('Doh Kromom Mountain', 'ភ្នំដោះក្រមុំ', 11, 'mountain'),
  ('Romnea Waterfall', 'ទឹកធ្លាក់រមនា', 11, 'waterfall'),
  ('Chrey Sre Waterfall', 'ទឹកធ្លាក់ច្រែង', 11, 'waterfall'),
  ('Chay Srei Waterfall', 'ទឹកធ្លាក់ឆាយស្រី', 11, 'waterfall'),
  ('Sen Monorom', 'ក្រុងសែនមនោរម្យ', 11, 'culture'),
  ('Mondulkiri Mountain Forests', 'តំបន់ព្រៃភ្នំ', 11, 'nature'),
  ('Mondulkiri Coffee Plantations', 'តំបន់ចម្ការកាហ្វេ', 11, 'nature'),
  ('Keo Seima Area', 'តំបន់កែវសីមា', 11, 'nature'),
  ('Ka Chanh Waterfall', 'ទឹកធ្លាក់កាចាញ', 16, 'waterfall'),
  ('Ratanakiri Natural Forest', 'តំបន់ព្រៃធម្មជាតិ', 16, 'nature'),
  ('Katieng Waterfall', 'ទឹកធ្លាក់កាទៀង', 16, 'waterfall'),
  ('Lomkod Lake', 'បឹងលំកុដ', 16, 'nature'),
  ('Phnom Eysei', 'ភ្នំឥន្ទ្រី', 16, 'mountain'),
  ('Borkeo Area', 'តំបន់បរកែវ', 16, 'nature'),
  ('Banlung City Surroundings', 'តំបន់ជុំវិញក្រុងបានលុង', 16, 'nature'),
  ('Kampi Sandy Beach', 'ឆ្នេរខ្សាច់កាំពី', 10, 'beach'),
  ('Kratie Riverside', 'មាត់ទន្លេក្រចេះ', 10, 'nature'),
  ('Mekong River in Kratie', 'ទន្លេមេគង្គ', 10, 'nature'),
  ('Koh Trong Cycling Route', 'តំបន់ជិះកង់កោះទ្រង់', 10, 'nature'),
  ('Kratie Flooded Forest', 'តំបន់ព្រៃលិចទឹក', 10, 'nature'),
  ('Kratie Sunset Viewpoints', 'តំបន់ទេសភាពថ្ងៃលិច', 10, 'nature'),
  ('Koh Trong Village', 'ភូមិកោះទ្រង់', 10, 'culture'),
  ('Kratie Rural Tourism Area', 'តំបន់ទេសចរណ៍ជនបទ', 10, 'nature'),
  ('Sopheakmit Waterfall', 'ទឹកធ្លាក់សុភមិត្រ', 19, 'waterfall'),
  ('Stung Treng Ramsar Wetland', 'តំបន់រ៉ាមសារ', 19, 'nature'),
  ('Koh Preah', 'កោះព្រះ', 19, 'nature'),
  ('Koh Han', 'កោះហាន', 19, 'nature'),
  ('Mekong River in Stung Treng', 'ទន្លេមេគង្គ', 19, 'nature'),
  ('Sekong River', 'ទន្លេសេកុង', 19, 'nature'),
  ('Stung Treng Flooded Forest', 'តំបន់ព្រៃលិចទឹក', 19, 'nature'),
  ('Stung Treng Riverbank', 'តំបន់មាត់ទន្លេ', 19, 'nature'),
  ('Stung Treng Ecotourism Area', 'តំបន់អេកូទេសចរណ៍', 19, 'nature'),
  ('Stung Treng City Scenery', 'តំបន់ទេសភាពជុំវិញក្រុងស្ទឹងត្រែង', 19, 'nature');

UPDATE seed_extra_destinations_tmp
SET image_url = 'images/teuk-chhar.png'
WHERE name = 'Teuk Chhar';

UPDATE seed_extra_destinations_tmp
SET image_url = 'images/french-watchtower.jpg'
WHERE name = 'French Watchtower';

INSERT INTO destinations
  (name, name_km, province_id, category, description, description_km, image_url, map_url)
SELECT
  d.name,
  d.name_km,
  d.province_id,
  d.category,
  CASE d.category
    WHEN 'temple' THEN CONCAT('This temple destination is in ', p.name, ', Cambodia. Visitors can explore its architecture and surroundings. Please respect worshippers and follow local site guidance.')
    WHEN 'beach' THEN CONCAT('This beach destination is in ', p.name, ', Cambodia. Visitors can enjoy the shoreline and nearby scenery. Please follow local safety advice and respect the coast.')
    WHEN 'mountain' THEN CONCAT('This mountain destination is in ', p.name, ', Cambodia. Its landscape offers a chance to experience the local natural setting. Please stay on permitted paths and follow local guidance.')
    WHEN 'waterfall' THEN CONCAT('This waterfall destination is in ', p.name, ', Cambodia. Visitors can enjoy the water and surrounding landscape. Please follow local safety advice and protect the natural area.')
    WHEN 'culture' THEN CONCAT('This cultural destination is in ', p.name, ', Cambodia. Visitors can learn about local heritage and community life. Please be considerate of residents and follow site guidance.')
    WHEN 'nature' THEN CONCAT('This nature destination is in ', p.name, ', Cambodia. It offers a chance to experience the local landscape and environment. Please follow community guidance and leave the surroundings undisturbed.')
    ELSE CONCAT('This place to visit is in ', p.name, ', Cambodia. Visitors can explore the destination and its local surroundings. Please respect community customs and follow local guidance.')
  END,
  CASE d.category
    WHEN 'temple' THEN CONCAT('នេះជាគោលដៅប្រាសាទមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចស្វែងយល់ពីស្ថាបត្យកម្ម និងតំបន់ជុំវិញ។ សូមគោរពអ្នកគោរពបូជា និងអនុវត្តតាមការណែនាំនៅទីតាំង។')
    WHEN 'beach' THEN CONCAT('នេះជាគោលដៅឆ្នេរមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចរីករាយជាមួយឆ្នេរ និងទេសភាពក្បែរនោះ។ សូមអនុវត្តតាមការណែនាំសុវត្ថិភាពក្នុងតំបន់ និងថែរក្សាឆ្នេរ។')
    WHEN 'mountain' THEN CONCAT('នេះជាគោលដៅភ្នំមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ទេសភាពនៅទីនេះផ្តល់ឱកាសឱ្យស្គាល់ធម្មជាតិក្នុងតំបន់។ សូមដើរតាមផ្លូវដែលអនុញ្ញាត និងអនុវត្តតាមការណែនាំ។')
    WHEN 'waterfall' THEN CONCAT('នេះជាគោលដៅទឹកធ្លាក់មួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចរីករាយជាមួយទឹក និងទេសភាពជុំវិញ។ សូមអនុវត្តតាមការណែនាំសុវត្ថិភាព និងថែរក្សាធម្មជាតិ។')
    WHEN 'culture' THEN CONCAT('នេះជាគោលដៅវប្បធម៌មួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចស្វែងយល់ពីបេតិកភណ្ឌក្នុងតំបន់ និងជីវិតសហគមន៍។ សូមគោរពប្រជាជនក្នុងតំបន់ និងអនុវត្តតាមការណែនាំ។')
    WHEN 'nature' THEN CONCAT('នេះជាគោលដៅធម្មជាតិមួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ទីនេះផ្តល់ឱកាសឱ្យស្គាល់ទេសភាព និងបរិស្ថានក្នុងតំបន់។ សូមអនុវត្តតាមការណែនាំរបស់សហគមន៍ និងកុំបំផ្លាញធម្មជាតិ។')
    ELSE CONCAT('នេះជាកន្លែងទេសចរណ៍មួយនៅខេត្ត', p.name_km, ' ប្រទេសកម្ពុជា។ ភ្ញៀវអាចស្វែងយល់ពីទីតាំង និងតំបន់ជុំវិញ។ សូមគោរពទំនៀមទម្លាប់សហគមន៍ និងអនុវត្តតាមការណែនាំក្នុងតំបន់។')
  END,
  COALESCE(d.image_url, CONCAT('images/', LOWER(REPLACE(d.name, ' ', '-')), '.jpg')),
  CONCAT('https://www.google.com/maps/search/?api=1&query=', REPLACE(d.name, ' ', '+'))
FROM seed_extra_destinations_tmp AS d
JOIN provinces AS p ON p.id = d.province_id
WHERE NOT EXISTS (
  SELECT 1
  FROM destinations AS existing
  WHERE existing.province_id = d.province_id
    AND LOWER(existing.name) = LOWER(d.name)
);

DROP TEMPORARY TABLE seed_extra_destinations_tmp;

INSERT INTO guides
  (full_name, full_name_km, province_id, languages, years_experience,
   bio_en, bio_km, price_half_day, price_full_day, multi_day_discount_percent)
VALUES
  ('Dara Demo 01', 'ដារ៉ា សាកល្បង ០១', 1, 'km,en', 5, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 20, 35, 10),
  ('Sophea Demo 02', 'សុភា សាកល្បង ០២', 1, 'km,en,th', 8, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 25, 40, 10),
  ('Malis Demo 03', 'ម៉ាលីស សាកល្បង ០៣', 2, 'km,en', 4, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 20, 35, 0),
  ('Vanna Demo 04', 'វណ្ណា សាកល្បង ០៤', 2, 'km,en,fr', 7, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 30, 45, 15),
  ('Rith Demo 05', 'រិទ្ធ សាកល្បង ០៥', 2, 'km,en', 3, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 25, 40, 10),
  ('Sokha Demo 06', 'សុខា សាកល្បង ០៦', 3, 'km,en,zh', 6, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 25, 40, 10),
  ('Bopha Demo 07', 'បុប្ផា សាកល្បង ០៧', 3, 'km,en', 9, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 30, 50, 15),
  ('Nary Demo 08', 'ណារី សាកល្បង ០៨', 4, 'km,en', 5, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 20, 35, 10),
  ('Vicheka Demo 09', 'វិច្ឆិកា សាកល្បង ០៩', 4, 'km,en,vi', 10, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 25, 45, 10),
  ('Sarin Demo 10', 'សារិន សាកល្បង ១០', 5, 'km,en', 6, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 20, 35, 10),
  ('Mony Demo 11', 'មុនី សាកល្បង ១១', 5, 'km,en', 11, 'Enjoys sharing natural landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពធម្មជាតិ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 25, 45, 15),
  ('Kosal Demo 12', 'កុសល សាកល្បង ១២', 6, 'km,en', 8, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 25, 40, 10),
  ('Vibol Demo 13', 'វិបុល សាកល្បង ១៣', 6, 'km,en,ja', 12, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 30, 50, 15),
  ('Srey Demo 14', 'ស្រី សាកល្បង ១៤', 7, 'km,en', 7, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 25, 40, 10),
  ('Dalin Demo 15', 'ដាលីន សាកល្បង ១៥', 7, 'km,en,fr', 13, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 30, 50, 15),
  ('Bunna Demo 16', 'ប៊ុនណា សាកល្បង ១៦', 7, 'km,en', 4, 'Focuses on local culture and food. Shares neighbourhood stops in a relaxed, friendly style.', 'ផ្តោតលើវប្បធម៌ និងម្ហូបក្នុងតំបន់។ ចែករំលែកកន្លែងគួរឱ្យចាប់អារម្មណ៍ក្នុងសហគមន៍ដោយរួសរាយ និងមិនប្រញាប់។', 20, 35, 0),
  ('Chenda Demo 17', 'ចិន្តា សាកល្បង ១៧', 8, 'km,en', 6, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 20, 35, 10),
  ('Pheaktra Demo 18', 'ភក្ត្រា សាកល្បង ១៨', 8, 'km,en,zh', 10, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 25, 45, 10),
  ('Ravy Demo 19', 'រ៉ាវី សាកល្បង ១៩', 9, 'km,en', 8, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 25, 40, 10),
  ('Sophal Demo 20', 'សុផល សាកល្បង ២០', 9, 'km,en', 14, 'Enjoys sharing natural landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពធម្មជាតិ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 30, 50, 15),
  ('Vireak Demo 21', 'វិរៈ សាកល្បង ២១', 10, 'km,en', 9, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 25, 40, 10),
  ('Chariya Demo 22', 'ចរិយា សាកល្បង ២២', 10, 'km,en,th', 12, 'Enjoys sharing natural landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពធម្មជាតិ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 30, 50, 15),
  ('Sokunthea Demo 23', 'សុគន្ធា សាកល្បង ២៣', 11, 'km,en', 5, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 25, 40, 10),
  ('Maly Demo 24', 'ម៉ាលី សាកល្បង ២៤', 11, 'km,en,zh', 10, 'Enjoys sharing natural landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពធម្មជាតិ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 30, 50, 15),
  ('Nita Demo 25', 'នីតា សាកល្បង ២៥', 11, 'km,en', 3, 'Focuses on local culture and history. Shares context in a thoughtful and respectful style.', 'ផ្តោតលើវប្បធម៌ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែកបរិបទដោយគិតគូរ និងគោរព។', 20, 35, 0),
  ('Davy Demo 26', 'ដាវី សាកល្បង ២៦', 12, 'km,en', 8, 'Focuses on local culture and history. Shares context in a thoughtful and respectful style.', 'ផ្តោតលើវប្បធម៌ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែកបរិបទដោយគិតគូរ និងគោរព។', 25, 40, 10),
  ('Malis Demo 27', 'ម៉ាលីស សាកល្បង ២៧', 12, 'km,en,zh', 12, 'Enjoys sharing local heritage and city life. Guides at a comfortable pace and welcomes questions.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងជីវិតក្នុងទីក្រុង។ ដឹកនាំដំណើរក្នុងល្បឿនសមស្រប និងស្វាគមន៍សំណួរ។', 30, 50, 15),
  ('Sophea Demo 28', 'សុភា សាកល្បង ២៨', 12, 'km,en', 5, 'Focuses on local culture and history. Shares context in a thoughtful and respectful style.', 'ផ្តោតលើវប្បធម៌ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែកបរិបទដោយគិតគូរ និងគោរព។', 25, 45, 10),
  ('Vanna Demo 29', 'វណ្ណា សាកល្បង ២៩', 13, 'km,en', 8, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 25, 40, 10),
  ('Rithy Demo 30', 'រិទ្ធី សាកល្បង ៣០', 13, 'km,en,fr', 15, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 30, 50, 15),
  ('Sreyneang Demo 31', 'ស្រីនាង សាកល្បង ៣១', 14, 'km,en', 6, 'Focuses on local heritage and scenery. Guides at an easy pace and adapts to visitor interests.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរយ៉ាងសម្រួល និងយកចិត្តទុកដាក់តាមចំណាប់អារម្មណ៍របស់ភ្ញៀវ។', 20, 35, 10),
  ('Borey Demo 32', 'បុរី សាកល្បង ៣២', 14, 'km,en,vi', 9, 'Enjoys sharing local heritage and countryside views. Keeps visits relaxed and welcoming.', 'ចូលចិត្តចែករំលែកអំពីបេតិកភណ្ឌ និងទេសភាពជនបទ។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 25, 45, 10),
  ('Kanha Demo 33', 'កញ្ញា សាកល្បង ៣៣', 15, 'km,en', 7, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 25, 40, 10),
  ('Makara Demo 34', 'មករា សាកល្បង ៣៤', 15, 'km,en', 13, 'Enjoys sharing natural landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពធម្មជាតិ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 30, 50, 15),
  ('Kunthea Demo 35', 'គន្ធា សាកល្បង ៣៥', 16, 'km,en', 5, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 25, 40, 10),
  ('Soklin Demo 36', 'សុខលីន សាកល្បង ៣៦', 16, 'km,en,ja', 11, 'Enjoys sharing natural landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពធម្មជាតិ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 30, 50, 15),
  ('Dalin Demo 37', 'ដាលីន សាកល្បង ៣៧', 16, 'km,en', 8, 'Focuses on nature and local scenery. Keeps outdoor visits calm and attentive to the surroundings.', 'ផ្តោតលើធម្មជាតិ និងទេសភាពក្នុងតំបន់។ ដឹកនាំដំណើរក្រៅផ្ទះដោយស្ងប់ស្ងាត់ និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 25, 45, 10),
  ('Sokha Demo 38', 'សុខា សាកល្បង ៣៨', 17, 'km,en', 7, 'Focuses on temple heritage and local history. Shares stories at a relaxed pace and welcomes questions.', 'ផ្តោតលើបេតិកភណ្ឌប្រាសាទ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែករឿងរ៉ាវដោយមិនប្រញាប់ និងស្វាគមន៍សំណួរ។', 25, 40, 10),
  ('Mony Demo 39', 'មុនី សាកល្បង ៣៩', 17, 'km,en,zh', 12, 'Enjoys sharing temple architecture and local stories. Keeps visits thoughtful and unhurried.', 'ចូលចិត្តចែករំលែកអំពីស្ថាបត្យកម្មប្រាសាទ និងរឿងរ៉ាវក្នុងតំបន់។ ដឹកនាំដំណើរដោយយកចិត្តទុកដាក់ និងមិនប្រញាប់។', 30, 50, 15),
  ('Sreymao Demo 40', 'ស្រីម៉ៅ សាកល្បង ៤០', 17, 'km,en', 4, 'Focuses on temple heritage and local history. Shares stories at a relaxed pace and welcomes questions.', 'ផ្តោតលើបេតិកភណ្ឌប្រាសាទ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែករឿងរ៉ាវដោយមិនប្រញាប់ និងស្វាគមន៍សំណួរ។', 25, 45, 10),
  ('Chann Demo 41', 'ចាន់ សាកល្បង ៤១', 18, 'km,en', 6, 'Focuses on coastal nature and island scenery. Encourages a relaxed visit and care for the environment.', 'ផ្តោតលើធម្មជាតិតំបន់ឆ្នេរ និងទេសភាពកោះ។ លើកទឹកចិត្តឱ្យទស្សនាដោយសម្រាក និងថែរក្សាបរិស្ថាន។', 25, 40, 10),
  ('Sophea Demo 42', 'សុភា សាកល្បង ៤២', 18, 'km,en,ko', 10, 'Enjoys sharing coastal scenery and island life. Guides at a friendly pace and adapts to visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពឆ្នេរ និងជីវិតលើកោះ។ ដឹកនាំដំណើរដោយរួសរាយ និងសម្របតាមភ្ញៀវ។', 30, 50, 15),
  ('Ratha Demo 43', 'រដ្ឋា សាកល្បង ៤៣', 18, 'km,en', 4, 'Focuses on coastal nature and island scenery. Encourages a relaxed visit and care for the environment.', 'ផ្តោតលើធម្មជាតិតំបន់ឆ្នេរ និងទេសភាពកោះ។ លើកទឹកចិត្តឱ្យទស្សនាដោយសម្រាក និងថែរក្សាបរិស្ថាន។', 20, 35, 0),
  ('Vuthy Demo 44', 'វុទ្ធី សាកល្បង ៤៤', 19, 'km,en', 7, 'Focuses on river nature and local community life. Keeps visits calm and respectful of the surroundings.', 'ផ្តោតលើធម្មជាតិតាមដងទន្លេ និងជីវិតសហគមន៍។ ដឹកនាំដំណើរដោយស្ងប់ស្ងាត់ និងគោរពបរិស្ថានជុំវិញ។', 20, 35, 10),
  ('Sokun Demo 45', 'សុខុន សាកល្បង ៤៥', 19, 'km,en,ko', 11, 'Enjoys sharing river landscapes and local stories. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពទន្លេ និងរឿងរ៉ាវក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 25, 45, 15),
  ('Srey Mom Demo 46', 'ស្រីមុំ សាកល្បង ៤៦', 20, 'km,en', 5, 'Focuses on local culture and countryside life. Guides in a relaxed style and welcomes questions.', 'ផ្តោតលើវប្បធម៌ និងជីវិតជនបទក្នុងតំបន់។ ដឹកនាំដំណើរដោយសម្រាក និងស្វាគមន៍សំណួរ។', 20, 35, 10),
  ('Dara Demo 47', 'ដារ៉ា សាកល្បង ៤៧', 20, 'km,en,vi', 9, 'Enjoys sharing local landscapes and everyday life. Keeps visits friendly and unhurried.', 'ចូលចិត្តចែករំលែកអំពីទេសភាព និងជីវិតប្រចាំថ្ងៃក្នុងតំបន់។ ដឹកនាំដំណើរដោយរួសរាយ និងមិនប្រញាប់។', 25, 45, 10),
  ('Rin Demo 48', 'រិន សាកល្បង ៤៨', 21, 'km,en', 6, 'Focuses on temple heritage and local history. Shares context in a thoughtful and respectful style.', 'ផ្តោតលើបេតិកភណ្ឌប្រាសាទ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែកបរិបទដោយគិតគូរ និងគោរព។', 20, 35, 10),
  ('Sokha Demo 49', 'សុខា សាកល្បង ៤៩', 21, 'km,en,fr', 12, 'Enjoys sharing temple architecture and local stories. Keeps visits thoughtful and unhurried.', 'ចូលចិត្តចែករំលែកអំពីស្ថាបត្យកម្មប្រាសាទ និងរឿងរ៉ាវក្នុងតំបន់។ ដឹកនាំដំណើរដោយយកចិត្តទុកដាក់ និងមិនប្រញាប់។', 25, 45, 15),
  ('Maly Demo 50', 'ម៉ាលី សាកល្បង ៥០', 22, 'km,en', 7, 'Focuses on local heritage and recent history. Shares difficult subjects carefully and respectfully.', 'ផ្តោតលើបេតិកភណ្ឌ និងប្រវត្តិសាស្ត្រក្នុងតំបន់។ ចែករំលែកប្រធានបទលំបាកដោយប្រុងប្រយ័ត្ន និងគោរព។', 20, 35, 10),
  ('Vanna Demo 51', 'វណ្ណា សាកល្បង ៥១', 22, 'km,en', 11, 'Enjoys sharing local landscapes and community stories. Keeps visits calm and considerate.', 'ចូលចិត្តចែករំលែកអំពីទេសភាព និងរឿងរ៉ាវសហគមន៍។ ដឹកនាំដំណើរដោយស្ងប់ស្ងាត់ និងគិតគូរ។', 25, 45, 15),
  ('Sopheap Demo 52', 'សុភាព សាកល្បង ៥២', 23, 'km,en', 6, 'Focuses on coastal nature and local food. Shares the area in a friendly, unhurried style.', 'ផ្តោតលើធម្មជាតិតំបន់ឆ្នេរ និងម្ហូបក្នុងតំបន់។ ចែករំលែកអំពីតំបន់ដោយរួសរាយ និងមិនប្រញាប់។', 20, 35, 10),
  ('Monyroth Demo 53', 'មុនីរត្ន សាកល្បង ៥៣', 23, 'km,en,zh', 10, 'Enjoys sharing coastal scenery and community life. Guides at a comfortable pace and welcomes questions.', 'ចូលចិត្តចែករំលែកអំពីទេសភាពឆ្នេរ និងជីវិតសហគមន៍។ ដឹកនាំដំណើរក្នុងល្បឿនសមស្រប និងស្វាគមន៍សំណួរ។', 25, 45, 15),
  ('Borey Demo 54', 'បុរី សាកល្បង ៥៤', 24, 'km,en', 5, 'Focuses on local scenery and heritage. Guides with a relaxed pace and care for the surroundings.', 'ផ្តោតលើទេសភាព និងបេតិកភណ្ឌក្នុងតំបន់។ ដឹកនាំដំណើរដោយសម្រាក និងយកចិត្តទុកដាក់ចំពោះបរិស្ថាន។', 20, 35, 10),
  ('Sreypov Demo 55', 'ស្រីពៅ សាកល្បង ៥៥', 24, 'km,en,th', 9, 'Enjoys sharing local landscapes and community stories. Keeps visits friendly and considerate.', 'ចូលចិត្តចែករំលែកអំពីទេសភាព និងរឿងរ៉ាវសហគមន៍។ ដឹកនាំដំណើរដោយរួសរាយ និងគិតគូរ។', 25, 45, 15),
  ('Dara Demo 56', 'ដារ៉ា សាកល្បង ៥៦', 25, 'km,en', 6, 'Focuses on local heritage and rural scenery. Shares the area in a relaxed and respectful style.', 'ផ្តោតលើបេតិកភណ្ឌ និងទេសភាពជនបទក្នុងតំបន់។ ចែករំលែកអំពីតំបន់ដោយសម្រាក និងគោរព។', 20, 35, 10),
  ('Sophea Demo 57', 'សុភា សាកល្បង ៥៧', 25, 'km,en,zh', 10, 'Enjoys sharing local landscapes and everyday life. Offers a friendly pace for visitors.', 'ចូលចិត្តចែករំលែកអំពីទេសភាព និងជីវិតប្រចាំថ្ងៃក្នុងតំបន់។ ផ្តល់ដំណើរកម្សាន្តក្នុងល្បឿនសមស្រប និងរួសរាយ។', 25, 45, 15);

UPDATE guides SET is_demo = 1;

INSERT INTO bookings
  (code, guide_id, destination_id, customer_name, customer_phone, group_size,
   start_date, end_date, session, total_price, status, note)
VALUES
  ('CTG-ABCDEFG2', 38, (SELECT id FROM destinations WHERE name = 'Angkor Wat'), 'Demo Guest One', '+855 12 000 001', 2, DATE_ADD(CURDATE(), INTERVAL 3 DAY), DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'morning', 25.00, 'pending', 'Fictional seed booking'),
  ('CTG-ABCDEFG3', 39, (SELECT id FROM destinations WHERE name = 'Bayon Temple'), 'Demo Guest Two', '+855 12 000 002', 4, DATE_ADD(CURDATE(), INTERVAL 3 DAY), DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'full_day', 50.00, 'confirmed', 'Fictional seed booking'),
  ('CTG-ABCDEFG4', 26, (SELECT id FROM destinations WHERE name = 'Wat Phnom'), 'Demo Guest Three', '+855 12 000 003', 3, DATE_ADD(CURDATE(), INTERVAL 4 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'afternoon', 25.00, 'pending', 'Fictional seed booking'),
  ('CTG-ABCDEFG5', 14, (SELECT id FROM destinations WHERE name = 'Bokor National Park'), 'Demo Guest Four', '+855 12 000 004', 2, DATE_ADD(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 6 DAY), 'full_day', 80.00, 'confirmed', 'Fictional seed booking'),
  ('CTG-ABCDEFG6', 41, (SELECT id FROM destinations WHERE name = 'Otres Beach'), 'Demo Guest Five', '+855 12 000 005', 5, DATE_ADD(CURDATE(), INTERVAL 6 DAY), DATE_ADD(CURDATE(), INTERVAL 6 DAY), 'morning', 25.00, 'cancelled', 'Fictional seed booking'),
  ('CTG-ABCDEFG7', 23, (SELECT id FROM destinations WHERE name = 'Bou Sra Waterfall'), 'Demo Guest Six', '+855 12 000 006', 3, DATE_ADD(CURDATE(), INTERVAL 7 DAY), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'full_day', 40.00, 'pending', 'Fictional seed booking'),
  ('CTG-ABCDEFG8', 44, (SELECT id FROM destinations WHERE name = 'Preah Rumkel'), 'Demo Guest Seven', '+855 12 000 007', 2, DATE_ADD(CURDATE(), INTERVAL 8 DAY), DATE_ADD(CURDATE(), INTERVAL 8 DAY), 'afternoon', 20.00, 'confirmed', 'Fictional seed booking');
