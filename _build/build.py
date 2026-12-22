#!/usr/bin/env python3
"""Builds the SitePilots pages.  python3 _build/build.py [prefix]
prefix '' writes the live site; prefix 'new' writes a noindex preview in /new/."""
import sys, os, re, json, html
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRE=(sys.argv[1] if len(sys.argv)>1 else '').strip('/')
B='/'+PRE+'/' if PRE else '/'
PAY='https://whop.com/checkout/plan_b0VQfNrk6u4yC/'
WA='https://wa.me/447444897171?text=Hi%20Ismael%2C%20I%27d%20like%20a%20free%20preview%20of%20a%20website%20for%20my%20business.'
WALINK='https://wa.me/447444897171?text=Hi%20Ismael%2C%20you%20contacted%20me%20about%20a%20website.%20Please%20send%20me%20the%20link.%20My%20business%20is%20'
CARLO='https://carloitalia.com/'; PORT='https://saltandpepperportland.co.uk/'
V='1'
PIXEL=open(os.path.join(ROOT,'_build/pixel.html')).read().strip()
PLANE='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 21 37 3 25 37 18 24Z" fill="currentColor"/></svg>'
WAI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'

def pay(label='Pay £99',cls='btn line'):
    return f'<a class="{cls}" data-checkout href="{PAY}" target="_blank" rel="noopener">{label}<span class="vh"> by card through Whop, opens in a new tab</span></a>'
def wa(label,cls='btn solid',href=WA):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener">{WAI}{label}</a>'
def pic(name,w=1440,h=950,alt='',lazy=True):
    return f'<img src="{B0}assets/{name}.webp" width="{w}" height="{h}" alt="{alt}"{" loading=lazy" if lazy else ""} decoding="async">'
B0='/'  # assets are shared by preview and live builds

TYPES=[('Restaurant','Restaurant'),('Café','Café'),('Trade','Trade'),('Salon','Salon or barber'),('Other','Other')]
def ask(i,live=False,town=False,pick='Restaurant',btn='Get my free preview'):
    chips=''.join(f'<label><input type="radio" name="type{i}" value="{v}"{" checked" if v==pick else ""}><span>{l}</span></label>' for v,l in TYPES)
    t=f'<div class="two"><label for="town{i}">Town or city</label><input type="text" id="town{i}" data-f="town" autocomplete="address-level2" maxlength="60" placeholder="e.g. Leeds"></div>' if town else ''
    return f'''<form class="ask{' live' if live else ''}" action="https://wa.me/447444897171" method="get" target="_blank">
<label for="name{i}">What’s your business called?</label>
<input type="text" id="name{i}" name="text" data-f="name" autocomplete="organization" maxlength="40" placeholder="Type your business name" required>
{t}<fieldset><legend>What kind of business is it?</legend><div class="types">{chips}</div></fieldset>
<button class="btn go" type="submit">{WAI}{btn}</button>
<p class="fine">Opens WhatsApp with your message ready to send. Rather not? <a data-mail href="mailto:hello@sitepilots.co.uk">Email us instead</a>.</p>
</form>'''

def faq(items,intro='Something else on your mind? Message us and Ismael will answer.'):
    return f'''<section class="faq" id="questions"><div class="wrap"><div><h2>Questions people ask first</h2><p class="sub">{intro}</p></div>
<div>{''.join(f'<details{" open" if k==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for k,(q,a) in enumerate(items))}</div></div></section>'''
def start(pick='Restaurant'):
    return f'''<section class="start on-green" id="start"><div class="wrap"><div><h2>Let’s build yours.</h2>
<p class="lede">Send your business name and we’ll reply on WhatsApp. You see the website first and decide after that.</p>
<p class="contact">WhatsApp or call <a href="tel:+447444897171">07444 897171</a><br>Email <a href="mailto:hello@sitepilots.co.uk">hello@sitepilots.co.uk</a></p>
<h3 style="margin-top:40px">Already seen your preview?</h3><p class="lede" style="margin-top:8px">Pay by card through Whop. Your receipt arrives by email and we get your site live.</p>
<div class="row">{pay('Pay £99 securely')}</div></div>
{ask('End',town=True,pick=pick)}</div></section>'''

def shell(path,title,desc,body,schema,cls='page',index=True,extra=''):
    url='https://sitepilots.co.uk/'+path
    home=B
    s=f'''<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{'<meta name="robots" content="noindex">' if PRE or not index else ''}
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0a4a38">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_GB">
<meta property="og:site_name" content="SitePilots">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://sitepilots.co.uk/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icon-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;700;800&{'family=Archivo:wght@600;900&family=Cormorant+Garamond:wght@600&' if 'demo' in body else ''}display=swap">
<link rel="stylesheet" href="/assets/site.css?v={V}">
<script src="/assets/site.js?v={V}" defer></script>
{''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False)+'</script>' for x in schema)}
{PIXEL}
</head>
<body class="{cls}">
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap">
<a class="logo" href="{home}" aria-label="SitePilots home">{PLANE}SitePilots</a>
<nav id="nav" aria-label="Main"><a href="{home}#work">Our work</a><a href="{home}#how">How it works</a><a href="{home}#pricing">Pricing</a><a href="{home}#questions">Questions</a><a data-checkout href="{PAY}" target="_blank" rel="noopener">Pay £99</a></nav>
<a class="btn go" href="#start"><i>Get a</i><b>free preview</b></a>
<button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 8h22M3 14h22M3 20h22" stroke="currentColor" stroke-width="2.6"/></svg></button>
</div></header>
<main id="main">
{body}
</main>
<footer><div class="wrap">
<div><a class="logo" href="{home}">{PLANE}SitePilots</a><p>Websites for independent businesses across England.</p><p style="margin-top:18px">© <span data-year>2026</span> SitePilots</p></div>
<ul><li><a href="{B}restaurant-websites/">Restaurants and cafés</a></li><li><a href="{B}websites-for-tradespeople/">Tradespeople</a></li><li><a href="{B}salon-websites/">Salons and beauty</a></li><li><a href="{B}web-design-england/">Where we work</a></li></ul>
<ul><li><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="tel:+447444897171">07444 897171</a></li><li><a href="mailto:hello@sitepilots.co.uk">Email</a></li><li><a href="{B}privacy.html">Privacy and cookies</a></li></ul>
</div></footer>
{extra}
</body>
</html>
'''
    out=os.path.join(ROOT,PRE,path); 
    if not path.endswith('.html'): out=os.path.join(out,'index.html')
    os.makedirs(os.path.dirname(out),exist_ok=True); open(out,'w').write(re.sub(r'\n{2,}','\n',s))

DOCK=f'<div class="dock"><a class="btn go" href="#start">Get a free preview</a>{wa("<span class=vh>Message us on WhatsApp</span>")}</div>'
BIZ={"@context":"https://schema.org","@type":"ProfessionalService","@id":"https://sitepilots.co.uk/#business","name":"SitePilots","url":"https://sitepilots.co.uk/","email":"hello@sitepilots.co.uk","telephone":"+447444897171","logo":"https://sitepilots.co.uk/assets/icon-512.png","image":"https://sitepilots.co.uk/assets/og.png","description":"Website design for independent restaurants, cafés, trades, salons and shops across England.","founder":{"@type":"Person","name":"Ismael Platt"},"address":{"@type":"PostalAddress","addressCountry":"GB"},"areaServed":{"@type":"AdministrativeArea","name":"England"},"priceRange":"£99","makesOffer":{"@type":"Offer","name":"Small business website design and build","price":"99","priceCurrency":"GBP","url":PAY}}
def faqschema(q): return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":a,"acceptedAnswer":{"@type":"Answer","text":re.sub('<[^>]+>','',b)}} for a,b in q]}

def site():
    return f'<div class="site"><img src="/assets/m-rest.webp" alt=""><div class="top"><strong>Your business</strong><span>Menu</span><span>Book</span><span>Find us</span></div><div class="txt"><em>Your business</em><p>Dinner tonight? See the menu and book in a few taps.</p><span>Book a table</span></div></div>'

Q=[("What do I get for £99?","A finished website designed around your business: your name, colours, photos, services or menu, opening hours, map and contact buttons. We agree the pages with you, and you see the site before you pay."),
("Do I really see it before I pay?","Yes. Send us your business name, we build a preview and send you the link. Ask for changes, or say no thanks. You only pay the £99 if you want to keep it."),
("Are there any monthly fees?","Only if you want us to look after it. For £10 a month we host the site, include your own web address and make small updates such as new prices or opening hours. If you’d rather arrange your own hosting and web address, the £99 is all you pay us."),
("Is the website mine?","Yes. Once you’ve paid the £99 it belongs to you, whether we host it or you do."),
("How long does it take?","It depends on what you need and how quickly we have your photos and details. We give you a date once we’ve seen the job, so it’s one we can keep."),
("Can customers book or order online?","Yes. We can link to a booking or delivery service you already use. If you want your own booking system built in, we quote for that separately. We built one for Carlo Italia."),
("How do I know you’re genuine?",f"Look at the <a href=\"{CARLO}\">Carlo Italia</a> and <a href=\"{PORT}\">Portland Salt &amp; Pepper Café</a> websites. Both are real businesses using sites we built. Payment goes through Whop’s card checkout and you get a receipt by email."),
("Do you work with businesses near me?","If you’re in England, yes. Everything happens by phone, WhatsApp and email, so it makes no difference whether you’re in Carlisle or Cornwall.")]

home=f'''<section class="hero on-green"><div class="wrap">
<div><h1>See your new website before you pay for it.</h1>
<p class="lede">We design websites for independent businesses across England. Tell us your name and we’ll build yours first. Keep it for £99, or walk away and pay nothing.</p>
{ask('Top',live=True)}</div>
<figure class="demo" data-t="Restaurant" data-dir="/assets/"><div class="browser"><div class="bar"><i></i><i></i><i></i><b>yourbusiness.co.uk</b></div>{site()}</div><div class="phone" aria-hidden="true">{site()}</div>
<figcaption>A quick mock-up. Your real preview uses your own photos, menu and prices.</figcaption></figure>
</div></section>

<section id="work"><div class="wrap">
<h2>Websites our clients use every day</h2>
<article class="job a"><a class="pic" href="{CARLO}" aria-label="Visit the Carlo Italia website">{pic('carlo',alt='Carlo Italia website on a computer')}{pic('carlo-m',520,1125,'Carlo Italia website on a phone')}</a>
<div class="say"><h3>Carlo Italia, Italian restaurant, Great Bookham</h3><div><p>Menus, directions and a Christmas page, plus a table booking system we built to replace the paid platform they were using. Each new booking lands on the owner’s WhatsApp.</p><p><a href="{CARLO}">Visit carloitalia.com</a></p></div></div></article>
<article class="job b"><div><h3>Portland Salt &amp; Pepper Café, South Norwood</h3><p>The whole menu with prices, photos of the real dishes, and an opening-hours sign that tells customers whether the café is open right now.</p><p><a href="{PORT}">Visit saltandpepperportland.co.uk</a></p></div>
<a class="pic" href="{PORT}" aria-label="Visit the Portland Salt and Pepper Café website">{pic('port',alt='Portland Salt and Pepper Café website on a computer')}{pic('port-m',520,1125,'Portland Salt and Pepper Café website on a phone')}</a></article>
<div class="samples"><h3>Two more styles to explore</h3><p class="sub" style="margin-top:8px">Fold and Halden are made-up businesses. We built these to show how different two sites can look.</p>
<div class="pair"><a href="/examples/bakery/">{pic('fold',alt='Fold bakery example website')}<strong>Fold, a bakery</strong><span>Quiet, warm and led by the photography</span></a>
<a href="/examples/electrician/">{pic('halden',alt='Halden Electrical example website')}<strong>Halden, an electrician</strong><span>Loud, with fixed prices up front</span></a></div></div>
</div></section>

<section class="called"><div class="wrap"><div><h2>Had a call or message from us?</h2><p>Then we may already have built a website for you. Send us your business name on WhatsApp and we’ll reply with your link.</p></div><div class="row">{wa('Send me my link','btn solid',WALINK)}</div></div></section>

<section class="mist" id="how"><div class="wrap"><h2>You decide after you’ve seen it</h2>
<ol class="steps"><li><h3>Tell us your business name</h3><p>One WhatsApp message is enough. We gather what’s already public, such as your photos, hours and reviews on Google, and ask you for anything missing.</p></li>
<li><h3>We build your website</h3><p>You get a link that works on your phone and computer. Tell us what to change: photos, wording, colours, prices.</p></li>
<li><h3>Keep it for £99, or don’t</h3><p>If you’re happy, pay by card and we put it live on your own web address. If it isn’t for you, that’s the end of it and you owe nothing.</p></li></ol></div></section>

<section id="pricing"><div class="wrap price"><div><h2>One price for the website</h2><p class="big">£99</p><p class="sub" style="margin-top:0">Paid once, after you’ve seen your site.</p>
<ul class="ticks"><li>Designed around your business</li><li>All the pages we agree together</li><li>Works properly on phones</li><li>Call, WhatsApp, map and booking buttons</li><li>Your changes made before it goes live</li></ul></div>
<div><dl class="bill"><dt><span>Design and build</span><span>£99 once</span></dt><dd>The complete website. It’s yours to keep.</dd>
<dt><span>Hosting and updates</span><span>£10 a month</span></dt><dd>Optional. We host the site, include your own web address and make small updates when you ask.</dd>
<dt><span>Booking system or online shop</span><span>Quoted</span></dt><dd>Only if you need one. You get a fixed price before we start.</dd></dl>
<div class="row"><a class="btn go" href="#start">Get my free preview</a>{pay()}</div><p class="note">Pay only once you’ve seen your preview and agreed what’s included. Card payment is handled by Whop, with a receipt by email.</p></div></div></section>

<section class="eng mist"><div class="wrap">SIGN<div><h2>Based in England, working all over it</h2><p>We work by phone, WhatsApp and email, so you get the same service in Carlisle as in Cornwall. No meetings to travel to and no agency to go through.</p><p>SitePilots is run by Ismael Platt. He answers your messages and builds your website, so you never have to explain things twice.</p><div class="row">{wa('Message Ismael')}</div></div></div></section>
{faq(Q)}
{start()}'''
ROADS=[('Newcastle','A1'),('Carlisle','A6'),('York','A19'),('Leeds','A58'),('Manchester','A56'),('Liverpool','A59'),('Sheffield','A57'),('Lincoln','A46'),('Birmingham','A45'),('Norwich','A11'),('Cambridge','A10'),('London','A40'),('Bristol','A38'),('Brighton','A23'),('Dover','A2'),('Truro','A39')]
SIGN='<div class="sign"><ul aria-label="Some of the places we work">'+''.join(f'<li>{c}<b aria-hidden="true">{r}</b></li>' for c,r in ROADS)+'</ul></div>'
home=home.replace('SIGN',SIGN)
shell('','Website Design for Small Businesses in England | £99 | SitePilots','Website design for independent restaurants, cafés, trades and salons across England. See your new website first, then keep it for £99 or pay nothing.',home,[BIZ,faqschema(Q)],'home',extra=DOCK)

def landing(path,crumb,title,desc,h1,lede,img,cap,needs_h,needs,mid,qs,pick):
    a=img
    body=f'''<section class="hero on-green"><div class="wrap"><div><h1>{h1}</h1><p class="lede">{lede}</p>
<div class="row"><a class="btn go" href="#start">Get my free preview</a>{pay()}</div><p class="fine">Free to look at. £99 once if you keep it.</p></div>
<figure class="pic">{pic(a,alt='',lazy=False)}{pic(a+'-m',520,1125,lazy=False)}<figcaption>{cap}</figcaption></figure></div></section>
<section><div class="wrap"><h2>{needs_h}</h2><dl class="needs">{''.join(f'<div><dt>{x}</dt><dd>{y}</dd></div>' for x,y in needs)}</dl></div></section>
{mid}{faq(qs)}{start(pick)}'''
    shell(path,title,desc,body,[{"@context":"https://schema.org","@type":"Service","name":crumb,"serviceType":"Website design","url":"https://sitepilots.co.uk/"+path,"provider":{"@id":"https://sitepilots.co.uk/#business"},"areaServed":{"@type":"AdministrativeArea","name":"England"},"offers":{"@type":"Offer","price":"99","priceCurrency":"GBP","url":PAY}},
     {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"SitePilots","item":"https://sitepilots.co.uk/"},{"@type":"ListItem","position":2,"name":crumb,"item":"https://sitepilots.co.uk/"+path}]},faqschema(qs)],extra=DOCK)
COST=("What does it cost?","£99 for the design and build, paid once after you’ve seen it. Hosting, your own web address and small updates are £10 a month if you’d like us to handle them.")
SEE=("Can I see it before I pay?","Yes. We build a preview first and send you the link. You only pay if you want to keep it.")

landing('restaurant-websites/','Restaurant websites','Restaurant Website Design in England | £99 | SitePilots','Restaurant and café websites with readable menus, table booking, hours and directions. See yours first, then keep it for £99. We work across England.',
'Restaurant websites that make booking easy','Your menu, opening hours and a booking button, all simple to use on a phone. That’s what people look for when they’re deciding where to eat.','carlo',f'<a href="{CARLO}">Carlo Italia</a>, a client in Great Bookham',
'What hungry customers want to find',[('A menu they can read','Real text with prices, so nobody has to zoom in on a photo of a printed menu.'),('A way to book','Your own booking system, or a clear button to the one you already use.'),('Hours and directions','Today’s opening hours and a map, never more than a tap away.'),('Photos of your food','Your dishes and your dining room, given space to do the selling.'),('Christmas and set menus','Seasonal pages added when you need them and taken down after.'),('Takeaway and delivery','Straight through to your Just Eat, Deliveroo or Uber Eats page.')],
f'''<section class="mist"><div class="wrap duo"><div><h2>Take bookings on your own website</h2><p>Guests choose a day, a time and how many people, then get a confirmation email with a link to cancel. The booking reaches you by WhatsApp and email.</p><p>Carlo Italia moved to this system from a paid booking platform in November 2026. It’s quoted separately, so ask us for a price.</p><div class="row">{wa('Ask about bookings')}</div></div>
<dl class="bill"><dt>Your tables, your rules</dt><dd>Set opening hours, table sizes and how far ahead people can book.</dd><dt>A simple staff page</dt><dd>See today’s tables, add phone bookings and walk-ins, and close dates for holidays.</dd><dt>No per-guest fees</dt><dd>You aren’t charged for every person who sits down.</dd></dl></div></section>''',
[COST,SEE,("Can I change the menu or prices later?","Yes. Small updates are part of the £10 a month plan. Send us the changes on WhatsApp and we’ll update the site."),("Can you show allergens?","Yes. We can mark allergens on the menu or link to your allergen sheet."),("Do you work with cafés and takeaways?","Yes. Have a look at <a href=\"https://saltandpepperportland.co.uk/\">Portland Salt &amp; Pepper Café</a>, which has its whole menu online with prices.")],'Restaurant')

landing('websites-for-tradespeople/','Websites for tradespeople','Websites for Tradespeople in England | £99 | SitePilots','Websites for plumbers, electricians, builders and roofers across England, with call buttons, reviews and quote requests. See yours first, then pay £99.',
'Websites that get tradespeople more calls','For plumbers, electricians, builders, roofers and decorators. Customers see your reviews, your past jobs and a big button to call you.','halden','<a href="/examples/electrician/">Halden Electrical</a>, a made-up business we built to show the style',
'What makes someone pick up the phone',[('Tap to call or WhatsApp','Big buttons on every screen, because most people look for a tradesperson on their phone.'),('The areas you cover','Towns and postcodes listed clearly, so customers know you’ll come to them.'),('Your Google reviews','What customers already say about you, shown where new ones will see it.'),('Finished jobs','Before and after photos, straight from your phone if that’s what you have.'),('Quote requests','Customers send the job and a photo without having to ring round.'),('Plain descriptions','Boilers, rewires, extensions, plastering: what you do, without jargon.')],'',
[COST,SEE,("I get my work from word of mouth. Do I need this?","Maybe not. But when someone passes your name on, the next step is often a search. A website with your reviews and recent jobs gives them a reason to call."),("Do I need a logo or professional photos?","No. We can start with your business name and the photos on your phone, and add better ones later."),("Will it show the areas I cover?","Yes. We list the towns you work in, which also helps search engines understand where you are.")],'Trade')

landing('salon-websites/','Salon and beauty websites','Salon and Barber Website Design in England | £99 | SitePilots','Websites for hair salons, barbers, nail techs and clinics across England, with prices, photos and a booking button. See yours first, then keep it for £99.',
'Salon websites with your prices, work and booking in one place','For hair salons, barbers, nail and lash techs and aesthetics clinics. Clients see what you do, what it costs and how to book.','fold','<a href="/examples/bakery/">Fold</a>, a made-up bakery we built. The same calm, photo-led style suits a salon.',
'What new clients check before they book',[('A clear price list','Treatments and prices they can see beforehand, so there are no surprises in the chair.'),('A booking button','Linked to Fresha, Treatwell, Booksy or WhatsApp, on every screen.'),('Your best work','The same photos that do well on your Instagram.'),('Your reviews','What clients say about you on Google.'),('The team','Who does what, so clients can ask for the person they want.'),('How to find you','Address, map, parking and opening hours.')],'',
[COST,SEE,("I already have Instagram. Do I need a website too?","Instagram is great for showing your work. A website gives people who search on Google your prices, booking link and reviews in one place."),("Can clients book through it?","Yes. We link to the booking system you already use, or add a WhatsApp button if you take bookings by message."),("Do you build sites for aesthetics clinics?","Yes. We set out treatments, practitioners and consultation booking clearly.")],'Salon')

landing('web-design-england/','Web design in England','Web Design Across England | Websites for £99 | SitePilots','SitePilots designs websites for independent businesses across England, from Newcastle to Truro. See your site first, then keep it for £99.',
'Web design for businesses all over England','Wherever you are, it works the same way: you message us, we build your website, and you decide once you’ve seen it.','port',f'<a href="{PORT}">Portland Salt &amp; Pepper Café</a>, a client in South Norwood',
'Why working at a distance works',[('Nothing to travel to','A few WhatsApp messages or a phone call covers it.'),('One person throughout','Ismael answers your messages and builds your website.'),('Built around your town','Your address, the areas you cover and your Google reviews, so local customers know they’re in the right place.'),('The same price everywhere','£99 in Newcastle, £99 in London.')],
f'<section class="eng mist"><div class="wrap">{SIGN}<div><h2>Your town not on the sign?</h2><p>We couldn’t fit all of England on it. If your business is anywhere in the country, send us its name and we’ll get started.</p><div class="row">{wa("Message Ismael")}</div></div></div></section>',
[COST,SEE,("Do we need to meet?","No. Everything is done by phone, WhatsApp and email. You approve the site from your own phone or computer."),("Do you only work in England?","England is our focus. If you’re elsewhere in the UK, message us anyway and we’ll tell you honestly whether we can help.")],'Restaurant')

P=open(os.path.join(ROOT,'_build/privacy-body.html')).read()
shell('privacy.html','Privacy and cookies | SitePilots','How SitePilots handles your information.',f'<section><div class="wrap legal"><h1>Privacy and cookies</h1>{P}</div></section>',[],index=False)

if not PRE:
    d=os.path.join(ROOT,'web-design-surrey'); os.makedirs(d,exist_ok=True)
    open(d+'/index.html','w').write('<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>SitePilots web design</title><link rel="canonical" href="https://sitepilots.co.uk/web-design-england/"><meta http-equiv="refresh" content="0; url=/web-design-england/"></head><body><p>This page has moved to <a href="/web-design-england/">web design in England</a>.</p></body></html>\n')
    pages=['','restaurant-websites/','websites-for-tradespeople/','salon-websites/','web-design-england/']
    open(os.path.join(ROOT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>https://sitepilots.co.uk/{p}</loc><lastmod>2026-12-22</lastmod></url>\n' for p in pages)+'</urlset>\n')
