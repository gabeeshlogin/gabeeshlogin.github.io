window.AV={
name:"Aventino",phone:"01932 988668",tel:"01932988668",wa:"447309469302",
addr:"198 Station Road, Addlestone KT15 2PD",
maps:"https://maps.google.com/?q=Aventino+Ristorante+Cafe+198+Station+Road+Addlestone+KT15+2PD",
hours:"Tuesday to Sunday, 5pm to 11pm · Closed Monday",
rating:"4.9",reviews:"152",
quotes:[["Cosy Italian, delicious food, very polite staff. Pasta al dente and excellent Tiramisu.","Gordojoe, Tripadvisor"],["Just had our first meal at Aventino and it was absolutely outstanding.","Adrian E, Tripadvisor"],["The pizza was fresh, perfectly cooked, and full of flavour.","Mushgan Z, Tripadvisor"],["Delicious food and lovely staff.","Sheila B, Tripadvisor"]],
menu:[
["Starters",[["Bruschetta","6.50","Toasted Italian bread, fresh tomatoes, basil, red onion, olive oil"],["Garlic Bread","5.50","Italian bread with cheese and garlic"],["Insalata Mista","4.50","Mixed seasonal salad"],["Mozzarella Caprese","7.90","Tomato, mozzarella, basil"],["Calamari Fritti","9.50","Deep-fried squid with garlic sauce"],["Burrata e Bresaola","9.90","Burrata, thin-sliced bresaola, rocket, olive oil"],["Gamberi Aglio, Olio e Peperoncino","10.90","King prawns, garlic, chilli, olive oil"],["Carpaccio di Filetto di Manzo","11.90","Beef carpaccio, parmesan, rocket, cherry tomatoes"]]],
["Pasta",[["Penne Alfredo","9.90","Garlic cream sauce · with chicken 12.90"],["Penne Arrabbiata","10.90","Spicy tomato, garlic, chilli, parsley"],["Spaghetti Aglio, Olio e Peperoncino","10.90","Garlic, chilli, parsley, olive oil"],["Tagliatelle Funghi","11.90","Three mushrooms in a tomato cream sauce"],["Penne al Forno","12.90","Baked with chicken in tomato cream, topped with mozzarella"],["Tagliatelle agli Spinaci","12.90","Chicken, spinach and blue cheese in garlic cream"],["Spaghetti Parmigiano","12.90","Courgette or mushroom, truffle cream · with beef fillet or prawns 17.90"],["Ravioli Ricotta e Spinaci","13.50","Ricotta and spinach ravioli in tomato sauce"],["Tagliatelle Salmone e Broccoli","13.50","Salmon and broccoli in a cream sauce"],["Spaghetti Frutti di Mare","14.90","Mixed seafood, white wine, garlic, tomato"]]],
["Pizza",[["Margherita","9.90","Tomato and mozzarella"],["Quattro Formaggi","10.90","Blue cheese, mozzarella, parmesan, goat's cheese"],["Tonno","11.50","Mozzarella, red onion, tuna"],["Mona Lisa","11.90","Mozzarella, Mediterranean vegetables"],["America","11.90","Mozzarella, pepperoni"],["Quattro Stagioni","12.90","Olives, artichoke, mushroom, pepperoni"],["Hawaiian","12.90","Mozzarella, pineapple and ham"],["Primavera","12.90","Courgette, goat's cheese, red onion, chilli"],["King Prawn","13.90","Mozzarella, king prawns, garlic"],["Rucola e Bresaola","13.90","Rocket, bresaola, cherry tomatoes, parmesan"]]],
["Risotto",[["Risotto ai Funghi","12.90","A selection of mushrooms in a creamy sauce"],["Risotto allo Zafferano e Scampi","14.90","Prawns, white wine and saffron"]]],
["Mains",[["Pollo Milanese","16.50","Parmesan and rosemary crumbed chicken, lemon pomodoro spaghetti"],["Saltimbocca della Casa","18.90","Chicken breast, Italian cheese, sun-dried tomato cream, vegetables"],["Sea Bass della Casa","20.50","Grilled sea bass, sautéed vegetables, potatoes"],["Salmone alla Griglia","22.50","Pan-seared salmon, vegetables, potatoes"],["Scampi alla Griglia","22.50","Grilled king prawns, herbs, garlic, Italian bread"],["Filetto al Pepe","27.90","Beef fillet steak, peppercorn sauce, vegetables, potatoes"]]]
]};
// render a tabbed menu: AVmenu(tabsEl, panelEl, itemFn)
window.AVmenu=function(tabs,panel,item){
  var s=AV.menu;
  function show(i){panel.innerHTML=s[i][1].map(item).join('');[].forEach.call(tabs.children,function(b,k){b.setAttribute('aria-selected',k===i)});}
  tabs.innerHTML=s.map(function(c,i){return '<button type="button" role="tab">'+c[0]+'</button>'}).join('');
  [].forEach.call(tabs.children,function(b,i){b.onclick=function(){show(i)}});
  show(0);
};
window.AVwa=function(t){return 'https://wa.me/'+AV.wa+'?text='+encodeURIComponent(t||'Hi Aventino, I\'d like to book a table for ')};
