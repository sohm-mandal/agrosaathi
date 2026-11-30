-- States and union territories a farmer can choose, the national Kisan Call Centre,
-- and one short guide so the new screens have something to show.
-- Crop timings are not included. Those need a state agriculture or KVK source.

insert into region (code, name) values
    ('andhra-pradesh', 'Andhra Pradesh'),
    ('arunachal-pradesh', 'Arunachal Pradesh'),
    ('assam', 'Assam'),
    ('bihar', 'Bihar'),
    ('chhattisgarh', 'Chhattisgarh'),
    ('goa', 'Goa'),
    ('gujarat', 'Gujarat'),
    ('haryana', 'Haryana'),
    ('himachal-pradesh', 'Himachal Pradesh'),
    ('jharkhand', 'Jharkhand'),
    ('karnataka', 'Karnataka'),
    ('kerala', 'Kerala'),
    ('madhya-pradesh', 'Madhya Pradesh'),
    ('maharashtra', 'Maharashtra'),
    ('manipur', 'Manipur'),
    ('meghalaya', 'Meghalaya'),
    ('mizoram', 'Mizoram'),
    ('nagaland', 'Nagaland'),
    ('odisha', 'Odisha'),
    ('punjab', 'Punjab'),
    ('rajasthan', 'Rajasthan'),
    ('sikkim', 'Sikkim'),
    ('tamil-nadu', 'Tamil Nadu'),
    ('telangana', 'Telangana'),
    ('tripura', 'Tripura'),
    ('uttar-pradesh', 'Uttar Pradesh'),
    ('uttarakhand', 'Uttarakhand'),
    ('west-bengal', 'West Bengal'),
    ('andaman-nicobar', 'Andaman and Nicobar Islands'),
    ('chandigarh', 'Chandigarh'),
    ('dadra-daman', 'Dadra and Nagar Haveli and Daman and Diu'),
    ('delhi', 'Delhi'),
    ('jammu-kashmir', 'Jammu and Kashmir'),
    ('ladakh', 'Ladakh'),
    ('lakshadweep', 'Lakshadweep'),
    ('puducherry', 'Puducherry');

-- Toll-free Kisan Call Centre, Ministry of Agriculture and Farmers Welfare. Open 6 am to 10 pm.
insert into helpline (id, region_code, phone) values
    ('44444444-4444-4444-8444-444444444401', null, '1800-180-1551');

insert into helpline_name (id, helpline_id, language_code, name) values
    ('44444444-4444-4444-8444-444444444402', '44444444-4444-4444-8444-444444444401', 'en', 'Kisan Call Centre'),
    ('44444444-4444-4444-8444-444444444403', '44444444-4444-4444-8444-444444444401', 'hi', 'किसान कॉल सेंटर'),
    ('44444444-4444-4444-8444-444444444404', '44444444-4444-4444-8444-444444444401', 'pa', 'ਕਿਸਾਨ ਕਾਲ ਸੈਂਟਰ'),
    ('44444444-4444-4444-8444-444444444405', '44444444-4444-4444-8444-444444444401', 'mr', 'किसान कॉल सेंटर');

insert into document (id, code, created_at) values
    ('55555555-5555-4555-8555-555555555501', 'how-to-use', timestamp '2026-12-01 00:00:00');

insert into summary (id, document_id, language_code, title, status) values
    ('55555555-5555-4555-8555-555555555511', '55555555-5555-4555-8555-555555555501', 'en', 'How to use Farm Friend', 'PUBLISHED'),
    ('55555555-5555-4555-8555-555555555512', '55555555-5555-4555-8555-555555555501', 'hi', 'खेती साथी का इस्तेमाल', 'PUBLISHED'),
    ('55555555-5555-4555-8555-555555555513', '55555555-5555-4555-8555-555555555501', 'pa', 'ਖੇਤੀ ਸਾਥੀ ਦੀ ਵਰਤੋਂ', 'PUBLISHED'),
    ('55555555-5555-4555-8555-555555555514', '55555555-5555-4555-8555-555555555501', 'mr', 'शेती साथी कसे वापरावे', 'PUBLISHED');

insert into summary_section (id, summary_id, sort_order, heading, body) values
    ('55555555-5555-4555-8555-555555555521', '55555555-5555-4555-8555-555555555511', 0, 'Your farm',
     'Choose your crops, then open My Space and set your state, district and land. Home shows what to do this season for those crops.'),
    ('55555555-5555-4555-8555-555555555522', '55555555-5555-4555-8555-555555555511', 1, 'Guides and the helpline',
     'Tap a guide to listen to it, save it, or say whether it helped. If something looks wrong, report it. The Kisan Call Centre button on Home calls 1800-180-1551, open from 6 am to 10 pm.'),
    ('55555555-5555-4555-8555-555555555523', '55555555-5555-4555-8555-555555555512', 0, 'आपका खेत',
     'अपनी फसलें चुनें, फिर मेरा खोलकर अपना राज्य, ज़िला और ज़मीन भरें। होम पर उन फसलों के लिए इस मौसम का काम दिखेगा।'),
    ('55555555-5555-4555-8555-555555555524', '55555555-5555-4555-8555-555555555512', 1, 'गाइड और हेल्पलाइन',
     'गाइड खोलकर उसे सुनें, सहेजें, या बताएं कि वह मददगार था या नहीं। कुछ गलत लगे तो रिपोर्ट करें। होम पर किसान कॉल सेंटर का बटन 1800-180-1551 पर कॉल करता है, सुबह 6 बजे से रात 10 बजे तक।'),
    ('55555555-5555-4555-8555-555555555525', '55555555-5555-4555-8555-555555555513', 0, 'ਤੁਹਾਡਾ ਖੇਤ',
     'ਆਪਣੀਆਂ ਫ਼ਸਲਾਂ ਚੁਣੋ, ਫਿਰ ਮੇਰਾ ਖੋਲ੍ਹ ਕੇ ਆਪਣਾ ਰਾਜ, ਜ਼ਿਲ੍ਹਾ ਅਤੇ ਜ਼ਮੀਨ ਭਰੋ। ਹੋਮ ਉੱਤੇ ਉਹਨਾਂ ਫ਼ਸਲਾਂ ਲਈ ਇਸ ਮੌਸਮ ਦਾ ਕੰਮ ਦਿਖੇਗਾ।'),
    ('55555555-5555-4555-8555-555555555526', '55555555-5555-4555-8555-555555555513', 1, 'ਗਾਈਡ ਅਤੇ ਹੈਲਪਲਾਈਨ',
     'ਗਾਈਡ ਖੋਲ੍ਹ ਕੇ ਉਸ ਨੂੰ ਸੁਣੋ, ਸੰਭਾਲੋ, ਜਾਂ ਦੱਸੋ ਕਿ ਉਹ ਮਦਦਗਾਰ ਸੀ ਜਾਂ ਨਹੀਂ। ਕੁਝ ਗਲਤ ਲੱਗੇ ਤਾਂ ਰਿਪੋਰਟ ਕਰੋ। ਹੋਮ ਉੱਤੇ ਕਿਸਾਨ ਕਾਲ ਸੈਂਟਰ ਦਾ ਬਟਨ 1800-180-1551 ਉੱਤੇ ਕਾਲ ਕਰਦਾ ਹੈ, ਸਵੇਰੇ 6 ਵਜੇ ਤੋਂ ਰਾਤ 10 ਵਜੇ ਤੱਕ।'),
    ('55555555-5555-4555-8555-555555555527', '55555555-5555-4555-8555-555555555514', 0, 'तुमचे शेत',
     'तुमची पिके निवडा, मग माझे उघडून तुमचे राज्य, जिल्हा आणि जमीन भरा. होम वर त्या पिकांसाठी या हंगामातले काम दिसेल.'),
    ('55555555-5555-4555-8555-555555555528', '55555555-5555-4555-8555-555555555514', 1, 'मार्गदर्शक आणि हेल्पलाइन',
     'मार्गदर्शक उघडून ऐका, जतन करा, किंवा तो उपयुक्त होता का ते सांगा. काही चूक वाटली तर कळवा. होम वरील किसान कॉल सेंटर बटण 1800-180-1551 वर कॉल करते, सकाळी 6 ते रात्री 10.');
