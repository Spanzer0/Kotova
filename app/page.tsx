// visualisoi kokonaiset työtunnit viime, tässä ja ensi kuussa ja esittää ne.
// useamman työntekijän samanaikainen näyttäminen mahdollista.
// virheenhallinta oikea muoto lisätylle päiväykselle sekä vain yksi merkintä
// per päiväys

"use client"
import { useState } from "react";

interface Tyontekija {
  id: number;
  nimi: string;
  vuorot: {
    paivays: Date;
    tunnit: number;
  }[];
}
// Hätäinen typescript korjaus, koska anytype ei ole hyväksyttävä.
interface Tunnus {
  tunnus:number
}
//Alkulista työntekijöistä
const employees = [
   {id:0, nimi:"Tero Testaaja", vuorot:[
    {paivays: new Date(2026,10,2), tunnit:8},
    {paivays: new Date(2026,10,6), tunnit:9},
    {paivays: new Date(2026,10,7), tunnit:6}
  ]},
{id:1, nimi:"Testaaja Höttönen", vuorot:[
    {paivays: new Date(2026,10,14), tunnit:8},
    {paivays: new Date(2026,10,15), tunnit:8},
    {paivays: new Date(2026,10,16), tunnit:8}
  ]},
  {id:2, nimi:"Testaaja Möttönen", vuorot:[
    {paivays: new Date(2026,10,22), tunnit:9},
    {paivays: new Date(2026,10,23), tunnit:10},
    {paivays: new Date(2026,10,24), tunnit:6}
  ]}
];
 
// Pääfunktio, joka luo listan työntekijöistä sekä näiden työtunneista.
// return = renderöity lista työntekijöistä sekä vuoroista
export default function Employeelist() {
  // kaksi statea työntekijöistä sekä nykyisestä ajankohdasta, jotka kummatkin päivitetään kun uusi työvuoro lisätään
  const [aikanyt, setNyt] = useState(new Date());
  const [list, setList] = useState(
    employees)
  // luodaan varsinainen lista lukemalla listan state 
  let listitems = list.map(emp => {
    // Tässä sekä viime kuussa tehdyt työtunnit.
    let kuukaudentunnit = 0;
    let viimekuuntunnit = 0;
    // viesti työntekijän tekemistä tunneista, oletusarvoisesti tunteja ei ole
    // vielä tehty
    let viesti = emp.nimi + " ei ole vielä tehtyjä tunteja.";
    // käydään läpi työntekijän vuorot ja lasketaan viime sekä tämän kuun työtunnit 
    emp.vuorot.map(vuoro => {
      if (vuoro.paivays.getMonth() === aikanyt.getMonth() &&
      vuoro.paivays.getFullYear() === aikanyt.getFullYear()) {
        kuukaudentunnit += vuoro.tunnit;
      } else if ( (vuoro.paivays.getMonth() < aikanyt.getMonth() &&
      vuoro.paivays.getFullYear() === aikanyt.getFullYear())) {
        viimekuuntunnit += vuoro.tunnit;
      }
      //lasketaan erotus ja asetetaan viesti sen mukaan onko tunteja kertynyt
      //enemmän vai vähemmän
      let erotus = kuukaudentunnit - viimekuuntunnit
      if (erotus < 0) viesti = " on tehnyt " + Math.abs(erotus) +"h Vähemmän työtunteja kuin viime kuussa."
      else if (erotus >= 0) viesti =" on tehnyt " + erotus +"h enemmän työtunteja kuin viime kuussa."
    })
    // palautetaan varsinainen renderöitävä sivun osa listaan
    return(
      <div>
        <li>
          {emp.nimi} {viesti}
          <ul>
            {emp.vuorot.map(vuoro => {
              return(
              <li>
                {vuoro.paivays.getDate()+"/"+(vuoro.paivays.getMonth()+1)+"/"+vuoro.paivays.getFullYear()+" "+vuoro.tunnit+"h"} 
              </li>)})
            }
            <li>Tunnit tässä kuussa {kuukaudentunnit}h.</li>
          </ul>
        </li>
        <Lisays tunnus={emp.id}/>
      </div>
   )
   }
  )
  // Aliohjelma, joka palauttaa lomakkeen johon työvuoro syötetään
  // tunnus = työnyekijä id.
  // return = renderöitävä osa lomakkeesta
  function Lisays(tunnus:Tunnus) {
    // Lukija lomakkeen datalle ja sen lähetys sen työntekijän vuorolistaan
    // lähettävälle aliohjelmalle.
  function handleSubmit(formData:FormData) {
   const data = formData.get("vuoroData");
   lisaaData(tunnus.tunnus, String(data));
}
  return(
      <form action={handleSubmit}>
      <input type="text" name="vuoroData"/>
      <button type="submit">Lisää</button>
      </form>
      );
}
  // datan työntekijän vuorolistaan lisäävä aliohjelma.
  // tunnus = työntekijän id.
  // data = lomakkeeseen syötetty String.
  function lisaaData(tunnus:number, data:string) {
    // päivitetään statessa tallessa oleva tämänhetkinen aika.
    setNyt(new Date());
    // palataan jos lomakkeeseen ei syötetty mitään 
    if (data.trim() === "") return;
    // leikataan lomakkeeseen syötetyt tiedot ja luetaan päiväys vuorolle
    const input = data.split("/");
    const paivays = new Date(
      Number(input[2]),
      Number(input[1]) -1,
      Number(input[0])
    );
    // luetaan työtunnit datasta
    const tunnit = Number(input[3]);
    console.log(paivays)
    // tarkastetaan ettei kumpikaan vaadituista kentistä ole väärän tyyppinen
    // tai syötetty väärässä muodossa.
    if (isNaN(paivays.getTime()) || isNaN(tunnit)) return;
    // suoritetaan vuorojen päivitys statessa olevaan työntekijälistaan jos
    // työntekijän id vastaa parametrina saatuun tunnukseen sekä samalle
    // päivälle ei ole vielä merkitty työtunteja.
    setList(prevList =>
      prevList.map(emp => {
        if (emp.id === tunnus && paivaEiMerkitty(paivays, emp)) {
          return {
            ...emp,
            vuorot: [
              ...emp.vuorot,
              { paivays, tunnit }
            ]
          };
        }
        return emp;
      })
    );
  }

  // Tarkistetaan löytyykö parametrina saatu päivä jo parametrina saadun
  // työntekijän vuorolistasta
  // merkittypaiva = merkittävän vuoron päivämäärä.
  // emp = työntekijä, jolle päiväystä yritetään tehdä.
  // return = totta jos päiväystä ei löytynyt listasta, väärin jos löytyi.
  function paivaEiMerkitty(merkittypaiva: Date, emp:Tyontekija) {
   let eimerkitty = true;
    emp.vuorot.map(vuoro => {
      if (vuoro.paivays.getTime() === merkittypaiva.getTime()){
        eimerkitty =  false;
      }
    })
    return eimerkitty;
  }
  // renderöitävä osa sivustosta
  return (
  <>
  <div>
    Lisää työvuoro muodossa päivä/kuukausi/vuosi/työtunnit esim. 30/11/2026/8 
    <ul>{listitems}</ul>
  </div>
  </>
  );
}


