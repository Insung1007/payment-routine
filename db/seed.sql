USE payment_routine;

INSERT IGNORE INTO services (name, category, cancel_url) VALUES
('넷플릭스', 'OTT', 'https://www.netflix.com/youraccount'),
('티빙', 'OTT', 'https://www.tving.com/mypage/subscription'),
('웨이브', 'OTT', 'https://www.wavve.com/my/ticket'),
('디즈니+', 'OTT', 'https://www.disneyplus.com/account'),
('왓챠', 'OTT', 'https://watcha.com/settings/subscription'),
('라프텔', 'OTT', 'https://laftel.net/membership/subscribed'),
('유튜브 프리미엄', '영상', 'https://www.youtube.com/paid_memberships'),
('멜론', '음악', 'https://www.melon.com/mymusic/ticket/mymusicticketlist.htm'),
('스포티파이', '음악', 'https://www.spotify.com/kr-ko/account/overview/'),
('애플 뮤직', '음악', 'https://apps.apple.com/account/subscriptions'),
('ChatGPT', 'AI', 'https://chatgpt.com/#settings/Subscription'),
('Claude', 'AI', 'https://claude.ai/settings/billing'),
('Google AI (Gemini)', 'AI', 'https://one.google.com/settings'),
('네이버 멤버십', '멤버십', 'https://nid.naver.com/membership/main'),
('쿠팡 와우', '멤버십', 'https://www.coupang.com/np/rocketwow'),
('배민클럽', '배달', 'https://www.baemin.com/'),
('요기패스', '배달', 'https://www.yogiyo.co.kr/'),
('iCloud+', '클라우드', 'https://www.icloud.com/'),
('Google One', '클라우드', 'https://one.google.com/'),
('네이버 MYBOX', '클라우드', 'https://mybox.naver.com/'),
('Xbox Game Pass', '게임', 'https://account.microsoft.com/services'),
('닌텐도 스위치 온라인', '게임', 'https://ec.nintendo.com/KR/ko/membership'),
('디스코드 니트로', '게임·소통', 'https://discord.com/settings/subscriptions'),
('PS Plus', '게임', 'https://store.playstation.com/');

SET @d = '2026-12-05';

INSERT INTO plans (service_id, name, list_price, cycle_months, checked_at)
SELECT id, '광고형', 7000, 1, @d FROM services WHERE name='넷플릭스'
UNION ALL SELECT id, '스탠다드', 13500, 1, @d FROM services WHERE name='넷플릭스'
UNION ALL SELECT id, '프리미엄', 17000, 1, @d FROM services WHERE name='넷플릭스'
UNION ALL SELECT id, '광고형', 5500, 1, @d FROM services WHERE name='티빙'
UNION ALL SELECT id, '베이직', 9500, 1, @d FROM services WHERE name='티빙'
UNION ALL SELECT id, '스탠다드', 13500, 1, @d FROM services WHERE name='티빙'
UNION ALL SELECT id, '프리미엄', 17000, 1, @d FROM services WHERE name='티빙'
UNION ALL SELECT id, '광고형', 5500, 1, @d FROM services WHERE name='웨이브'
UNION ALL SELECT id, '베이직', 7900, 1, @d FROM services WHERE name='웨이브'
UNION ALL SELECT id, '스탠다드', 10900, 1, @d FROM services WHERE name='웨이브'
UNION ALL SELECT id, '프리미엄', 13900, 1, @d FROM services WHERE name='웨이브'
UNION ALL SELECT id, '광고형', 7000, 1, @d FROM services WHERE name='디즈니+'
UNION ALL SELECT id, '스탠다드', 11500, 1, @d FROM services WHERE name='디즈니+'
UNION ALL SELECT id, '프리미엄', 16500, 1, @d FROM services WHERE name='디즈니+'
UNION ALL SELECT id, '베이직', 7900, 1, @d FROM services WHERE name='왓챠'
UNION ALL SELECT id, '프리미엄', 12900, 1, @d FROM services WHERE name='왓챠'
UNION ALL SELECT id, '베이직', 9900, 1, @d FROM services WHERE name='라프텔'
UNION ALL SELECT id, '프리미엄', 14900, 1, @d FROM services WHERE name='라프텔'
UNION ALL SELECT id, '라이트', 8500, 1, @d FROM services WHERE name='유튜브 프리미엄'
UNION ALL SELECT id, '프리미엄', 14900, 1, @d FROM services WHERE name='유튜브 프리미엄'
UNION ALL SELECT id, '300회', 5280, 1, @d FROM services WHERE name='멜론'
UNION ALL SELECT id, '모바일', 7590, 1, @d FROM services WHERE name='멜론'
UNION ALL SELECT id, '스트리밍', 8690, 1, @d FROM services WHERE name='멜론'
UNION ALL SELECT id, '베이직', 8690, 1, @d FROM services WHERE name='스포티파이'
UNION ALL SELECT id, '개인', 11990, 1, @d FROM services WHERE name='스포티파이'
UNION ALL SELECT id, '학생', 6600, 1, @d FROM services WHERE name='스포티파이'
UNION ALL SELECT id, '개인', 8900, 1, @d FROM services WHERE name='애플 뮤직'
UNION ALL SELECT id, '가족', 13500, 1, @d FROM services WHERE name='애플 뮤직'
UNION ALL SELECT id, 'Go', 13000, 1, @d FROM services WHERE name='ChatGPT'
UNION ALL SELECT id, 'Plus', 29000, 1, @d FROM services WHERE name='ChatGPT'
UNION ALL SELECT id, 'Pro', 30000, 1, @d FROM services WHERE name='Claude'
UNION ALL SELECT id, 'Plus', 7500, 1, @d FROM services WHERE name='Google AI (Gemini)'
UNION ALL SELECT id, 'Pro', 29000, 1, @d FROM services WHERE name='Google AI (Gemini)'
UNION ALL SELECT id, '월간 멤버십', 4900, 1, @d FROM services WHERE name='네이버 멤버십'
UNION ALL SELECT id, '월간 와우', 7890, 1, @d FROM services WHERE name='쿠팡 와우'
UNION ALL SELECT id, '신규 월간', 3990, 1, @d FROM services WHERE name='배민클럽'
UNION ALL SELECT id, '기본', 2900, 1, @d FROM services WHERE name='요기패스'
UNION ALL SELECT id, 'Plus', 3900, 1, @d FROM services WHERE name='요기패스'
UNION ALL SELECT id, 'Classic', 9900, 1, @d FROM services WHERE name='요기패스'
UNION ALL SELECT id, '50GB', 1100, 1, @d FROM services WHERE name='iCloud+'
UNION ALL SELECT id, '200GB', 4400, 1, @d FROM services WHERE name='iCloud+'
UNION ALL SELECT id, '2TB', 14000, 1, @d FROM services WHERE name='iCloud+'
UNION ALL SELECT id, '100GB', 2400, 1, @d FROM services WHERE name='Google One'
UNION ALL SELECT id, '2TB', 11900, 1, @d FROM services WHERE name='Google One'
UNION ALL SELECT id, '80GB', 1650, 1, @d FROM services WHERE name='네이버 MYBOX'
UNION ALL SELECT id, '180GB', 3300, 1, @d FROM services WHERE name='네이버 MYBOX'
UNION ALL SELECT id, '2TB', 11000, 1, @d FROM services WHERE name='네이버 MYBOX'
UNION ALL SELECT id, 'Essential', 10800, 1, @d FROM services WHERE name='Xbox Game Pass'
UNION ALL SELECT id, 'Premium', 14900, 1, @d FROM services WHERE name='Xbox Game Pass'
UNION ALL SELECT id, 'PC', 15500, 1, @d FROM services WHERE name='Xbox Game Pass'
UNION ALL SELECT id, 'Ultimate', 19000, 1, @d FROM services WHERE name='Xbox Game Pass'
UNION ALL SELECT id, '개인 1개월', 5900, 1, @d FROM services WHERE name='닌텐도 스위치 온라인'
UNION ALL SELECT id, '개인 12개월', 24900, 12, @d FROM services WHERE name='닌텐도 스위치 온라인'
UNION ALL SELECT id, '베이직', 3500, 1, @d FROM services WHERE name='디스코드 니트로'
UNION ALL SELECT id, '니트로', 9800, 1, @d FROM services WHERE name='디스코드 니트로'
UNION ALL SELECT id, '에센셜', 12000, 1, @d FROM services WHERE name='PS Plus'
UNION ALL SELECT id, '스페셜', 18000, 1, @d FROM services WHERE name='PS Plus'
UNION ALL SELECT id, '프리미엄', 21000, 1, @d FROM services WHERE name='PS Plus';

INSERT IGNORE INTO plan_benefits (plan_id, service_id, note)
SELECT p.id, s.id, '택1'
FROM plans p JOIN services host ON p.service_id = host.id, services s
WHERE host.name = '네이버 멤버십'
  AND s.name IN ('넷플릭스', '스포티파이', 'Xbox Game Pass');

INSERT IGNORE INTO plan_benefits (plan_id, service_id, note)
SELECT p.id, s.id, '포함'
FROM plans p JOIN services host ON p.service_id = host.id, services s
WHERE host.name = '쿠팡 와우'
  AND s.name IN ('배민클럽', '요기패스');
