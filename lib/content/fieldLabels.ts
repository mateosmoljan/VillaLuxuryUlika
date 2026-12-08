export type FieldPlace = {
  page: string;
  section: string;
  what: string;
  order: number;
};

export const pageOrder = [
  "Početna",
  "Vila",
  "Cjenik",
  "Okolica",
  "Kontakt",
  "Događaji",
  "Navigacija",
  "Podnožje",
  "Zajedničko",
  "Ostalo",
];

const featureNames = [
  "Posteljina", "Dodatni jastuci i deke", "Vješalice", "Zavjese za zamračivanje", "Sušilo za kosu", "Topla voda", "Osnovna oprema", "Kuhinja", "Hladnjak", "Zamrzivač", "Mikrovalna pećnica", "Osnovni pribor za kuhanje", "Posuđe i pribor za jelo", "Perilica posuđa", "Štednjak", "Pećnica", "Aparat za kavu", "Kuhalo za vodu", "Toster", "Pribor za roštilj", "Kompaktor otpada za kućanstvo", "Sredstva za čišćenje", "Stalak za sušenje odjeće", "Perilica rublja", "Glačalo", "Smart TV", "Stol za stolni tenis", "Knjige", "Gramofon", "Wifi", "Dječji krevetić", "Dječje knjige i igračke", "Stolica za hranjenje", "Dječje posuđe", "Kadica za bebe", "Poklopci utičnica", "Klima uređaj", "Unutarnji kamin", "Centralno grijanje", "Stražnje dvorište", "Roštilj", "Bazen", "Ležaljke za sunčanje", "Suncobrani", "Ljetna kuhinja", "Vanjski tuš", "Vanjski namještaj", "Vanjski prostor gdje gosti mogu jesti", "Masažna kada", "Sauna", "Besplatno parkiranje na posjedu", "Punjač za električna vozila", "Privatni ulaz", "Domaćin vas dočekuje", "Dopušteni dugoročni boravci", "Zabranjeno pušenje", "Aparat za gašenje požara", "Prva pomoć", "Sef", "Detektor dima", "Detektor ugljikovog monoksida",
];
const distanceNames = ["More", "Plaža", "Trgovina prehrambenim proizvodima", "Restoran", "Banka / Bankomat", "Ljekarna", "Bolnica / Ambulanta", "Pošta", "Benzinska postaja", "Sportski tereni", "Željeznički kolodvor", "Zračna luka"];

const exact: Record<string, Omit<FieldPlace, "order">> = {
  "Titles.homepage_title": { page: "Početna", section: "Naslov stranice", what: "Glavni naslov" },
  "Titles.property_name": { page: "Vila", section: "Naslov", what: "Naslov stranice vile" },
  "Titles.Villa_Map_Location": { page: "Vila", section: "Karta", what: "Naslov lokacije na karti" },
  "Titles.Availability_Calendar": { page: "Vila", section: "Kalendar", what: "Naslov kalendara dostupnosti" },
  "Titles.Availability_Appointments_sub": { page: "Vila", section: "Kalendar", what: "Podnaslov slobodnih termina" },
  "Titles.Price_list": { page: "Cjenik", section: "Naslov", what: "Naslov stranice cjenika" },
  "Titles.Photogallery": { page: "Početna", section: "Galerija na početnoj", what: "Naslov fotogalerije" },
  "Titles.Surrondings": { page: "Okolica", section: "Naslov", what: "Naslov stranice okolice" },
  "Titles.Surrondings_sub": { page: "Okolica", section: "Naslov", what: "Podnaslov okolice" },
  "Buttons.Show_Gallery": { page: "Početna", section: "Galerija na početnoj", what: "Gumb Pokaži galeriju" },
  "Buttons.Show_more": { page: "Početna", section: "O vili", what: "Gumb Prikaži više" },
  "Buttons.Show_less": { page: "Početna", section: "O vili", what: "Gumb Prikaži manje" },
  "Navigation.navlinks.0": { page: "Navigacija", section: "Izbornik", what: "Stavka izbornika: vila" },
  "Navigation.navlinks.1": { page: "Navigacija", section: "Izbornik", what: "Stavka izbornika: cjenik" },
  "Navigation.navlinks.2": { page: "Navigacija", section: "Izbornik", what: "Stavka izbornika: fotogalerije" },
  "Navigation.navlinks.3": { page: "Navigacija", section: "Izbornik", what: "Stavka izbornika: okolica" },
  "Navigation.navlinks.4": { page: "Navigacija", section: "Izbornik", what: "Stavka izbornika: kontakt" },
  "Navigation.navLinksButton": { page: "Navigacija", section: "Izbornik", what: "Gumb Rezerviraj" },
  "HeaderSwiper.titles.0": { page: "Početna", section: "Naslovnica", what: "Naslov prvog slajda" },
  "HeaderSwiper.titles.1": { page: "Početna", section: "Naslovnica", what: "Naslov drugog slajda" },
  "HeaderSwiper.titles.2": { page: "Početna", section: "Naslovnica", what: "Naslov trećeg slajda" },
  "HeaderSwiper.titles.3": { page: "Početna", section: "Naslovnica", what: "Naslov četvrtog slajda" },
  "HeaderSwiper.descriptions.0": { page: "Početna", section: "Naslovnica", what: "Tekst ispod prvog slajda" },
  "HeaderSwiper.descriptions.1": { page: "Početna", section: "Naslovnica", what: "Tekst ispod drugog slajda" },
  "HeaderSwiper.descriptions.2": { page: "Početna", section: "Naslovnica", what: "Tekst ispod trećeg slajda" },
  "HeaderSwiper.descriptions.3": { page: "Početna", section: "Naslovnica", what: "Tekst ispod četvrtog slajda" },
  "HeaderSwiper.button": { page: "Početna", section: "Naslovnica", what: "Gumb Pročitaj više" },
  "About.title": { page: "Početna", section: "O vili", what: "Naslov odjeljka" },
  "About.des": { page: "Početna", section: "O vili", what: "Uvodni odlomak" },
  "About.des2": { page: "Početna", section: "O vili", what: "Tekst iza Prikaži više" },
  "About.the_space.title": { page: "Početna", section: "O vili", what: "Naslov opisa prostora" },
  "About.the_space.des": { page: "Početna", section: "O vili", what: "Opis prostora" },
  "About.the_space.des2": { page: "Početna", section: "O vili", what: "Dodatni opis prostora" },
  "About.guest_access.title": { page: "Početna", section: "O vili", what: "Naslov pristupa gostima" },
  "About.guest_access.des": { page: "Početna", section: "O vili", what: "Tekst o pristupu gostima" },
  "About.locations.title": { page: "Početna", section: "Izleti", what: "Naslov popisa izleta" },
  "Distances.title": { page: "Početna", section: "Udaljenosti", what: "Naslov udaljenosti" },
  "Distances.button": { page: "Početna", section: "Udaljenosti", what: "Gumb Prikaži kartu" },
  "Acommodation.subtitle": { page: "Početna", section: "Smještaj", what: "Podnaslov kartice smještaja" },
  "Acommodation.title": { page: "Početna", section: "Smještaj", what: "Naslov kartice smještaja" },
  "Acommodation.card_title": { page: "Početna", section: "Smještaj", what: "Naslov unutar kartice" },
  "Acommodation.card_des": { page: "Početna", section: "Smještaj", what: "Prvi opis kartice" },
  "Acommodation.card_des2": { page: "Početna", section: "Smještaj", what: "Drugi opis kartice" },
  "Acommodation.card_des3": { page: "Početna", section: "Smještaj", what: "Treći opis kartice" },
  "Photogalleries.subtitle": { page: "Početna", section: "Galerija na početnoj", what: "Podnaslov galerije" },
  "Photogalleries.title": { page: "Početna", section: "Galerija na početnoj", what: "Naslov galerije" },
  "Photogalleries.button": { page: "Početna", section: "Galerija na početnoj", what: "Gumb galerije" },
  "Tourist_Guide.subtitle": { page: "Početna", section: "Vodič", what: "Podnaslov vodiča" },
  "Tourist_Guide.title": { page: "Početna", section: "Vodič", what: "Naslov vodiča" },
  "Send_Message.des": { page: "Početna", section: "Poruka", what: "Tekst iznad obrasca" },
  "Send_Message.button": { page: "Početna", section: "Poruka", what: "Gumb Pošalji poruku" },
  "Footer.year": { page: "Podnožje", section: "Podnožje", what: "Redak s godinom i imenom" },
  "Footer.rights": { page: "Podnožje", section: "Podnožje", what: "Sva prava pridržana" },
  "Footer.created_by": { page: "Podnožje", section: "Podnožje", what: "Potpis izrade stranice" },
  "Footer.Discover.title": { page: "Podnožje", section: "Podnožje", what: "Naslov stupca Otkrijte" },
  "Footer.Discover.list.Pula": { page: "Podnožje", section: "Podnožje", what: "Poveznica Vodnjan Info" },
  "Footer.Discover.list.Guide": { page: "Podnožje", section: "Podnožje", what: "Poveznica turističkog vodiča" },
  "Footer.Contact_Us.title": { page: "Podnožje", section: "Podnožje", what: "Naslov stupca Kontaktirajte nas" },
  "Categorization.title.0": { page: "Vila", section: "Kategorizacija", what: "Natpis uz zvjezdice" },
  "Categorization.title.1": { page: "Vila", section: "Kategorizacija", what: "Natpis uz kapacitet" },
  "Categorization.title.2": { page: "Vila", section: "Kategorizacija", what: "Natpis uz veličinu" },
  "Categorization.title.3": { page: "Vila", section: "Kategorizacija", what: "Natpis uz vrt" },
  "Villa_Description.des": { page: "Vila", section: "Opis", what: "Uvodni opis vile" },
  "Villa_Description.subtitle": { page: "Vila", section: "Opis", what: "Naslov opisa prostora" },
  "Villa_Description.des2": { page: "Vila", section: "Opis", what: "Dugi opis prostora" },
  "Villa_Description.subtitle2": { page: "Vila", section: "Opis", what: "Naslov pristupa gostima" },
  "Villa_Description.des3": { page: "Vila", section: "Opis", what: "Kratki tekst o sadržajima" },
  "Villa_Features.title": { page: "Vila", section: "Sadržaji", what: "Naslov značajki" },
  "Villa_Features.title2": { page: "Vila", section: "Sadržaji", what: "Naslov Što ovo mjesto nudi" },
  "Villa_Features.title3": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Spavaća soba" },
  "Villa_Features.title4": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Kupaonica" },
  "Villa_Features.title5": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Kuhinja i blagovaonica" },
  "Villa_Features.title6": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Praonica" },
  "Villa_Features.title7": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Zabava" },
  "Villa_Features.title8": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Internet i ured" },
  "Villa_Features.title9": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Obitelj" },
  "Villa_Features.title10": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Grijanje i hlađenje" },
  "Villa_Features.title11": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Vanjski prostor" },
  "Villa_Features.title12": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Wellness zona" },
  "Villa_Features.title13": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Parkiranje" },
  "Villa_Features.title14": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Usluge" },
  "Villa_Features.title15": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Sigurnost doma" },
  "Villa_Features.title16": { page: "Vila", section: "Sadržaji", what: "Naslov skupine Nisu uključeni" },
  "Villa_Features.button": { page: "Vila", section: "Sadržaji", what: "Gumb Prikaži sve pogodnosti" },
  "Pricelist.title": { page: "Cjenik", section: "Uvod", what: "Naslov cjenika" },
  "Pricelist.subtitle": { page: "Cjenik", section: "Uvod", what: "Podnaslov cjenika" },
  "Pricelist.list.des": { page: "Cjenik", section: "Uvod", what: "Uvodni tekst uz stavke" },
  "Pricelist.list.inner_list.item1": { page: "Cjenik", section: "Uvod", what: "Prva stavka uvjeta" },
  "Pricelist.list.inner_list.item2": { page: "Cjenik", section: "Uvod", what: "Druga stavka uvjeta" },
  "Pricelist.list.inner_list.item3": { page: "Cjenik", section: "Uvod", what: "Treća stavka uvjeta" },
  "Pricelist.list.inner_list.item4": { page: "Cjenik", section: "Uvod", what: "Četvrta stavka uvjeta" },
  "Pricelist.list.des2": { page: "Cjenik", section: "Uvod", what: "Tekst ispod stavki" },
  "Payment_conditions.subtitle": { page: "Cjenik", section: "Plaćanje", what: "Podnaslov uvjeta plaćanja" },
  "Payment_conditions.title": { page: "Cjenik", section: "Plaćanje", what: "Naslov uvjeta plaćanja" },
  "Payment_conditions.des": { page: "Cjenik", section: "Plaćanje", what: "Prvi odlomak uvjeta" },
  "Payment_conditions.des2": { page: "Cjenik", section: "Plaćanje", what: "Drugi odlomak uvjeta" },
  "Payment_conditions.des3": { page: "Cjenik", section: "Plaćanje", what: "Treći odlomak, i predujam u kalkulatoru" },
  "Payment_conditions.des4": { page: "Cjenik", section: "Plaćanje", what: "Četvrti odlomak uvjeta" },
  "Payment_conditions.des5": { page: "Cjenik", section: "Plaćanje", what: "Peti odlomak uvjeta" },
  "Payment_conditions.des6": { page: "Cjenik", section: "Plaćanje", what: "Šesti odlomak uvjeta" },
  "Payment_conditions.title2": { page: "Cjenik", section: "Plaćanje", what: "Naslov načina plaćanja" },
  "Payment_conditions.methods.0": { page: "Cjenik", section: "Plaćanje", what: "Prvi način plaćanja" },
  "Payment_conditions.methods.1": { page: "Cjenik", section: "Plaćanje", what: "Drugi način plaćanja" },
  "Payment_conditions.methods.2": { page: "Cjenik", section: "Plaćanje", what: "Treći način plaćanja" },
  "Map_Location.title": { page: "Vila", section: "Karta", what: "Naslov prozora s kartom" },
  "Availability_Calendar.title": { page: "Vila", section: "Kalendar", what: "Naslov kalendara na stranici" },
  "Villa_BookStay.des": { page: "Vila", section: "Rezervacija", what: "Tekst uz gumb za rezervaciju" },
  "Villa_BookStay.des2": { page: "Vila", section: "Rezervacija", what: "Drugi tekst uz rezervaciju" },
  "Villa_BookStay.button": { page: "Vila", section: "Rezervacija", what: "Gumb za rezervaciju" },
  "How_Reserve.subtitle": { page: "Cjenik", section: "Kako rezervirati", what: "Podnaslov uputa" },
  "How_Reserve.title": { page: "Cjenik", section: "Kako rezervirati", what: "Naslov uputa" },
  "How_Reserve.steps.title": { page: "Cjenik", section: "Kako rezervirati", what: "Naslov prvog koraka" },
  "How_Reserve.steps.des": { page: "Cjenik", section: "Kako rezervirati", what: "Tekst prvog koraka" },
  "How_Reserve.steps.title2": { page: "Cjenik", section: "Kako rezervirati", what: "Naslov drugog koraka" },
  "How_Reserve.steps.des2": { page: "Cjenik", section: "Kako rezervirati", what: "Tekst drugog koraka" },
  "How_Reserve.steps.subtitle": { page: "Cjenik", section: "Kako rezervirati", what: "Podnaslov koraka" },
  "How_Reserve.steps.span": { page: "Cjenik", section: "Kako rezervirati", what: "Prva kratka napomena" },
  "How_Reserve.steps.span2": { page: "Cjenik", section: "Kako rezervirati", what: "Druga kratka napomena" },
  "How_Reserve.steps.span3": { page: "Cjenik", section: "Kako rezervirati", what: "Treća kratka napomena" },
  "How_Reserve.steps.title3": { page: "Cjenik", section: "Kako rezervirati", what: "Naslov trećeg koraka" },
  "How_Reserve.steps.des3": { page: "Cjenik", section: "Kako rezervirati", what: "Tekst trećeg koraka" },
  "Environs.title": { page: "Okolica", section: "Uvod", what: "Naslov okolice" },
  "Environs.des": { page: "Okolica", section: "Uvod", what: "Uvodni tekst okolice" },
  "Environs.button": { page: "Okolica", section: "Uvod", what: "Gumb na stranici okolice" },
  "Environs.title2": { page: "Okolica", section: "Uvod", what: "Drugi naslov okolice" },
  "Environs.des2": { page: "Okolica", section: "Uvod", what: "Drugi tekst okolice" },
  "Environs.subtitle": { page: "Okolica", section: "Uvod", what: "Podnaslov okolice" },
  "PriceTable.title": { page: "Cjenik", section: "Tablica cijena", what: "Zaglavlje stupca razdoblja" },
  "PriceTable.title2": { page: "Cjenik", section: "Tablica cijena", what: "Zaglavlje stupca cijene" },
  "PriceTable.title3": { page: "Cjenik", section: "Tablica cijena", what: "Zaglavlje trećeg stupca" },
  "PriceTable.title4": { page: "Cjenik", section: "Tablica cijena", what: "Zaglavlje četvrtog stupca" },
  "Contact.title": { page: "Kontakt", section: "Stranica", what: "Naslov stranice" },
  "Contact.Contact_Form.name": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Ime" },
  "Contact.Contact_Form.email": { page: "Kontakt", section: "Obrazac", what: "Natpis polja E-mail" },
  "Contact.Contact_Form.phone": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Telefon" },
  "Contact.Contact_Form.home": { page: "Kontakt", section: "Obrazac", what: "Natpis polja kuće" },
  "Contact.Contact_Form.adults": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Odrasli" },
  "Contact.Contact_Form.children": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Djeca" },
  "Contact.Contact_Form.arrival": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Dolazak" },
  "Contact.Contact_Form.departure": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Odlazak" },
  "Contact.Contact_Form.message": { page: "Kontakt", section: "Obrazac", what: "Natpis polja Poruka" },
  "Contact.Contact_Form.des": { page: "Kontakt", section: "Obrazac", what: "Tekst ispod obrasca" },
  "Contact.Contact_Form.button": { page: "Kontakt", section: "Obrazac", what: "Gumb slanja" },
  "Contact.Contact_Form.sent": { page: "Kontakt", section: "Obrazac", what: "Poruka nakon slanja" },
  "Contact.Contact_Form.invalid_email": { page: "Kontakt", section: "Obrazac", what: "Upozorenje za krivi e-mail" },
  "Contact.Contact_Info.contact_person": { page: "Kontakt", section: "Podaci", what: "Natpis kontakt osobe" },
  "Contact.Contact_Info.mobile": { page: "Kontakt", section: "Podaci", what: "Natpis mobitela" },
  "Contact.Contact_Info.email": { page: "Kontakt", section: "Podaci", what: "Natpis e-maila" },
  "Contact.Contact_Info.address": { page: "Kontakt", section: "Podaci", what: "Natpis adrese" },
  "Contact.Contact_Info.we_speak": { page: "Kontakt", section: "Podaci", what: "Natpis jezika koje govorimo" },
  "Calendar.one": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: siječanj" },
  "Calendar.two": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: veljača" },
  "Calendar.three": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: ožujak" },
  "Calendar.four": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: travanj" },
  "Calendar.five": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: svibanj" },
  "Calendar.six": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: lipanj" },
  "Calendar.seven": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: srpanj" },
  "Calendar.eight": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: kolovoz" },
  "Calendar.nine": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: rujan" },
  "Calendar.ten": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: listopad" },
  "Calendar.eleven": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: studeni" },
  "Calendar.twelve": { page: "Vila", section: "Kalendar", what: "Naziv mjeseca: prosinac" },
  "Calendar.booked": { page: "Vila", section: "Kalendar", what: "Oznaka zauzetog dana" },
  "Calendar.checkIn": { page: "Vila", section: "Kalendar", what: "Oznaka dolaska" },
  "Calendar.checkOut": { page: "Vila", section: "Kalendar", what: "Oznaka odlaska" },
  "Calendar.reset": { page: "Vila", section: "Kalendar", what: "Gumb za poništavanje" },
  "Calendar.back": { page: "Vila", section: "Kalendar", what: "Gumb natrag" },
  "Calendar.next": { page: "Vila", section: "Kalendar", what: "Gumb naprijed" },
  "Events.title": { page: "Događaji", section: "Stranica", what: "Naslov stranice" },
  "Events.subtitle": { page: "Događaji", section: "Stranica", what: "Podnaslov stranice" },
  "Events.button": { page: "Događaji", section: "Stranica", what: "Gumb na stranici" },
  "Events.package_title": { page: "Događaji", section: "Paketi", what: "Naslov paketa" },
  "Events.p4_title": { page: "Događaji", section: "Paketi", what: "Naslov dodatnog paketa" },
  "Events.p4_des": { page: "Događaji", section: "Paketi", what: "Opis dodatnog paketa" },
  "Breadcrumb.villa-luxury-ulika": { page: "Navigacija", section: "Putanja", what: "Naziv stranice vile" },
  "Breadcrumb.pricelist": { page: "Navigacija", section: "Putanja", what: "Naziv stranice cjenika" },
  "Breadcrumb.contact": { page: "Navigacija", section: "Putanja", what: "Naziv stranice kontakta" },
  "Breadcrumb.photogallery": { page: "Navigacija", section: "Putanja", what: "Naziv stranice fotogalerije" },
  "Breadcrumb.surroundings": { page: "Navigacija", section: "Putanja", what: "Naziv stranice okolice" },
  "Breadcrumb.events": { page: "Navigacija", section: "Putanja", what: "Naziv stranice događaja" },
  "StayPlanner.booked": { page: "Vila", section: "Kalkulator", what: "Oznaka zauzeto" },
  "StayPlanner.free": { page: "Vila", section: "Kalkulator", what: "Oznaka slobodno" },
  "StayPlanner.today": { page: "Vila", section: "Kalkulator", what: "Oznaka danas" },
  "StayPlanner.selected": { page: "Vila", section: "Kalkulator", what: "Oznaka odabranog termina" },
  "StayPlanner.past": { page: "Vila", section: "Kalkulator", what: "Oznaka prošlog datuma" },
  "StayPlanner.ask": { page: "Vila", section: "Kalkulator", what: "Oznaka na upit" },
  "StayPlanner.nights": { page: "Vila", section: "Kalkulator", what: "Riječ noći" },
  "StayPlanner.total": { page: "Vila", section: "Kalkulator", what: "Natpis zbroja noći" },
  "StayPlanner.advance": { page: "Vila", section: "Kalkulator", what: "Natpis predujma" },
  "StayPlanner.rest": { page: "Vila", section: "Kalkulator", what: "Natpis ostatka pri dolasku" },
  "StayPlanner.prev": { page: "Vila", section: "Kalkulator", what: "Gumb prethodni mjesec" },
  "StayPlanner.next": { page: "Vila", section: "Kalkulator", what: "Gumb sljedeći mjesec" },
  "StayPlanner.blocked": { page: "Vila", section: "Kalkulator", what: "Poruka da termin ima zauzetu noć" },
  "StayPlanner.in": { page: "Vila", section: "Kalkulator", what: "Natpis dolaska" },
  "StayPlanner.out": { page: "Vila", section: "Kalkulator", what: "Natpis odlaska" },
  "StayPlanner.adults": { page: "Vila", section: "Kalkulator", what: "Natpis odrasli" },
  "StayPlanner.children": { page: "Vila", section: "Kalkulator", what: "Natpis djeca" },
  "HostExtras.capacity": { page: "Vila", section: "Kategorizacija", what: "Vrijednost kapaciteta" },
  "HostExtras.stars": { page: "Vila", section: "Kategorizacija", what: "Zvjezdice kategorizacije" },
  "HostExtras.read_more": { page: "Početna", section: "O vili", what: "Stariji gumb Read more" },
  "HostExtras.read_less": { page: "Početna", section: "O vili", what: "Stariji gumb Read less" },
  "HostExtras.brand": { page: "Početna", section: "Galerija na početnoj", what: "Ime vile uz galeriju" },
};

const tripNames = ["Aquacolors", "Brijuni", "Arena u Puli", "Akvarij", "Istralandia"];
const guideNames = ["Akvarij", "Brijuni", "Aquacolors", "Arena", "Istralandia", "Plaža"];
const months = ["siječanj", "veljača", "ožujak", "travanj", "svibanj", "lipanj", "srpanj", "kolovoz", "rujan", "listopad", "studeni", "prosinac"];

export function describeField(key: string): FieldPlace {
  const known = exact[key];
  if (known) return withOrder(known);
  const featureTitle = key.match(/^Villa_Features\.card\.title\.(\d+)$/);
  if (featureTitle) {
    const index = Number(featureTitle[1]);
    const name = featureNames[index] || `sadržaj ${index + 1}`;
    return at(withOrder({ page: "Vila", section: "Sadržaji", what: `Naziv sadržaja: ${name}` }), index);
  }
  const featureDes = key.match(/^Villa_Features\.card\.des\.(\d+)$/);
  if (featureDes) {
    const index = Number(featureDes[1]);
    const name = featureNames[index] || `sadržaj ${index + 1}`;
    return at(withOrder({ page: "Vila", section: "Sadržaji", what: `Opis sadržaja: ${name}` }), 100 + index);
  }
  const distance = key.match(/^Distances\.place\.(\d+)$/);
  if (distance) {
    const index = Number(distance[1]);
    const name = distanceNames[index] || `mjesto ${index + 1}`;
    return at(withOrder({ page: "Početna", section: "Udaljenosti", what: `Naziv mjesta: ${name}` }), index);
  }
  const trip = key.match(/^About\.locations\.des\.(\d+)$/);
  if (trip) {
    const index = Number(trip[1]);
    const name = tripNames[index] || `izlet ${index + 1}`;
    return at(withOrder({ page: "Početna", section: "Izleti", what: `Opis izleta: ${name}` }), index);
  }
  const guide = key.match(/^Tourist_Guide\.image_des\.(\d+)$/);
  if (guide) {
    const index = Number(guide[1]);
    const name = guideNames[index] || `fotografija ${index + 1}`;
    return at(withOrder({ page: "Početna", section: "Vodič", what: `Tekst uz fotografiju: ${name}` }), index);
  }
  const eventDetail = key.match(/^Events\.packages\.(\d+)\.(title|price|details)\.?(\d+)?$/);
  if (eventDetail) {
    const pack = Number(eventDetail[1]) + 1;
    const kind = eventDetail[2] === "title" ? "Naziv paketa" : eventDetail[2] === "price" ? "Cijena paketa" : `Stavka ${Number(eventDetail[3]) + 1} paketa`;
    return withOrder({ page: "Događaji", section: "Paketi", what: `${kind} ${pack}` });
  }
  return withOrder({ page: "Ostalo", section: "Ostalo", what: "Tekst na stranici" });
}

export function fieldLabel(place: Pick<FieldPlace, "page" | "what">) {
  return `${place.page} · ${place.what}`;
}

export function mediaFieldLabel(collection: string, index: number) {
  const number = index + 1;
  if (collection === "hero") return `Početna · Naslovnica · Slika ${number}`;
  if (collection === "property") return `Vila · Galerija · Slika ${number}`;
  if (collection === "surroundings") return `Okolica · Fotografija ${number}`;
  return `Stranica · Slika ${number}`;
}

function at(place: FieldPlace, index: number): FieldPlace {
  return { ...place, order: place.order + index };
}

function withOrder(place: Omit<FieldPlace, "order">): FieldPlace {
  const pageIndex = Math.max(0, pageOrder.indexOf(place.page));
  const sectionRank = sectionRankOf(place.page, place.section);
  return { ...place, order: pageIndex * 1000 + sectionRank };
}

function sectionRankOf(page: string, section: string) {
  const ranks: Record<string, string[]> = {
    Početna: ["Naslov stranice", "Naslovnica", "O vili", "Izleti", "Udaljenosti", "Smještaj", "Galerija na početnoj", "Vodič", "Poruka"],
    Vila: ["Naslov", "Kategorizacija", "Opis", "Sadržaji", "Rezervacija", "Kalkulator", "Kalendar", "Karta"],
    Cjenik: ["Naslov", "Uvod", "Tablica cijena", "Plaćanje", "Kako rezervirati"],
    Okolica: ["Naslov", "Uvod"],
    Kontakt: ["Stranica", "Podaci", "Obrazac"],
    Događaji: ["Stranica", "Paketi"],
    Navigacija: ["Izbornik", "Putanja"],
    Podnožje: ["Podnožje"],
  };
  const list = ranks[page] || [];
  const index = list.indexOf(section);
  return (index === -1 ? list.length : index) * 20;
}

export const monthNames = months;
