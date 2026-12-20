/**
 * Référentiel international réel (mission de finalisation, Partie 6) — généré une fois à
 * partir de deux bibliothèques maintenues (`world-countries`, données ISO 3166 complètes
 * incluant indicatifs téléphoniques/devises/drapeaux ; `@vvo/tzdb`, fuseaux IANA réels avec
 * leur pays et leurs villes principales), jamais saisi à la main. Volontairement NON
 * importé au runtime du frontend : les deux bibliothèques sources (plus de 700 Ko de JSON à
 * elles deux une fois dépliées) restent en `devDependencies`, seul ce fichier généré,
 * compact, est embarqué dans le bundle. Pour régénérer après une mise à jour de ces
 * bibliothèques : voir le script conservé dans l'historique de cette mission (non committé
 * tel quel, reproductible depuis `node_modules/world-countries` + `node_modules/@vvo/tzdb`).
 */
export type CountryTimezone = {
    name: string;
    mainCities: string[];
};

export type Country = {
    code: string;
    name: string;
    flag: string;
    dialCode: string | null;
    currency: string | null;
    timezones: CountryTimezone[];
};

/**
 * Marchés de lancement prioritaires (Abiola, mission de finalisation Partie 6) — mis en
 * avant en tête de liste ; tous les autres pays restent sélectionnables en dessous,
 * jamais masqués (`01_MVP_SPECIFICATIONS.md`/l'exigence explicite : ne pas limiter
 * artificiellement le produit à une seule région).
 */
export const PRIORITY_COUNTRY_CODES = ["BJ", "NG", "TG", "GH", "CI", "SN", "BF", "NE", "GN", "SL", "LR", "CM", "GA", "CG", "FR", "BE", "US", "CA", "GB", "DE"];

export const COUNTRIES: Country[] = [
    {
        code: "BJ",
        name: "Benin",
        flag: "🇧🇯",
        dialCode: "+229",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Porto-Novo",
                mainCities: [
                    "Cotonou",
                    "Abomey-Calavi",
                    "Porto-Novo",
                    "Parakou"
                ]
            }
        ]
    },
    {
        code: "NG",
        name: "Nigeria",
        flag: "🇳🇬",
        dialCode: "+234",
        currency: "NGN",
        timezones: [
            {
                name: "Africa/Lagos",
                mainCities: [
                    "Lagos",
                    "Kano",
                    "Ibadan",
                    "Abuja"
                ]
            }
        ]
    },
    {
        code: "TG",
        name: "Togo",
        flag: "🇹🇬",
        dialCode: "+228",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Lome",
                mainCities: [
                    "Lomé",
                    "Sokodé",
                    "Kara",
                    "Atakpamé"
                ]
            }
        ]
    },
    {
        code: "GH",
        name: "Ghana",
        flag: "🇬🇭",
        dialCode: "+233",
        currency: "GHS",
        timezones: [
            {
                name: "Africa/Accra",
                mainCities: [
                    "Kumasi",
                    "Accra",
                    "Tamale",
                    "Takoradi"
                ]
            }
        ]
    },
    {
        code: "CI",
        name: "Ivory Coast",
        flag: "🇨🇮",
        dialCode: "+225",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Abidjan",
                mainCities: [
                    "Abidjan",
                    "Abobo",
                    "Bouaké",
                    "Korhogo"
                ]
            }
        ]
    },
    {
        code: "SN",
        name: "Senegal",
        flag: "🇸🇳",
        dialCode: "+221",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Dakar",
                mainCities: [
                    "Dakar",
                    "Pikine",
                    "Touba",
                    "Guédiawaye"
                ]
            }
        ]
    },
    {
        code: "BF",
        name: "Burkina Faso",
        flag: "🇧🇫",
        dialCode: "+226",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Ouagadougou",
                mainCities: [
                    "Ouagadougou",
                    "Bobo-Dioulasso",
                    "Koudougou",
                    "Saaba"
                ]
            }
        ]
    },
    {
        code: "NE",
        name: "Niger",
        flag: "🇳🇪",
        dialCode: "+227",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Niamey",
                mainCities: [
                    "Niamey",
                    "Maradi",
                    "Zinder",
                    "Tahoua"
                ]
            }
        ]
    },
    {
        code: "GN",
        name: "Guinea",
        flag: "🇬🇳",
        dialCode: "+224",
        currency: "GNF",
        timezones: [
            {
                name: "Africa/Conakry",
                mainCities: [
                    "Conakry",
                    "Camayenne",
                    "Nzérékoré",
                    "Kankan"
                ]
            }
        ]
    },
    {
        code: "SL",
        name: "Sierra Leone",
        flag: "🇸🇱",
        dialCode: "+232",
        currency: "SLL",
        timezones: [
            {
                name: "Africa/Freetown",
                mainCities: [
                    "Freetown",
                    "Kenema",
                    "Bo",
                    "Koidu"
                ]
            }
        ]
    },
    {
        code: "LR",
        name: "Liberia",
        flag: "🇱🇷",
        dialCode: "+231",
        currency: "LRD",
        timezones: [
            {
                name: "Africa/Monrovia",
                mainCities: [
                    "Monrovia",
                    "Gbarnga",
                    "Buchanan",
                    "Ganta"
                ]
            }
        ]
    },
    {
        code: "CM",
        name: "Cameroon",
        flag: "🇨🇲",
        dialCode: "+237",
        currency: "XAF",
        timezones: [
            {
                name: "Africa/Douala",
                mainCities: [
                    "Douala",
                    "Yaoundé",
                    "Bamenda",
                    "Bafoussam"
                ]
            }
        ]
    },
    {
        code: "GA",
        name: "Gabon",
        flag: "🇬🇦",
        dialCode: "+241",
        currency: "XAF",
        timezones: [
            {
                name: "Africa/Libreville",
                mainCities: [
                    "Libreville",
                    "Port-Gentil",
                    "Franceville",
                    "Owendo"
                ]
            }
        ]
    },
    {
        code: "CG",
        name: "Republic of the Congo",
        flag: "🇨🇬",
        dialCode: "+242",
        currency: "XAF",
        timezones: [
            {
                name: "Africa/Brazzaville",
                mainCities: [
                    "Brazzaville",
                    "Pointe-Noire",
                    "Dolisie",
                    "Nkayi"
                ]
            }
        ]
    },
    {
        code: "FR",
        name: "France",
        flag: "🇫🇷",
        dialCode: "+33",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Paris",
                mainCities: [
                    "Paris",
                    "Marseille",
                    "Lyon",
                    "Toulouse"
                ]
            }
        ]
    },
    {
        code: "BE",
        name: "Belgium",
        flag: "🇧🇪",
        dialCode: "+32",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Brussels",
                mainCities: [
                    "Brussels",
                    "Antwerp",
                    "Gent",
                    "Charleroi"
                ]
            }
        ]
    },
    {
        code: "US",
        name: "United States",
        flag: "🇺🇸",
        dialCode: "+1",
        currency: "USD",
        timezones: [
            {
                name: "America/Adak",
                mainCities: [
                    "Adak"
                ]
            },
            {
                name: "Pacific/Honolulu",
                mainCities: [
                    "Honolulu",
                    "East Honolulu",
                    "Pearl City",
                    "Makakilo / Kapolei / Honokai Hale"
                ]
            },
            {
                name: "America/Anchorage",
                mainCities: [
                    "Anchorage",
                    "Fairbanks",
                    "Juneau",
                    "Eagle River"
                ]
            },
            {
                name: "America/Los_Angeles",
                mainCities: [
                    "Los Angeles",
                    "San Diego",
                    "San Jose",
                    "San Francisco"
                ]
            },
            {
                name: "America/Denver",
                mainCities: [
                    "Denver",
                    "El Paso",
                    "Albuquerque",
                    "Colorado Springs"
                ]
            },
            {
                name: "America/Phoenix",
                mainCities: [
                    "Phoenix",
                    "Tucson",
                    "Mesa",
                    "Chandler"
                ]
            },
            {
                name: "America/Chicago",
                mainCities: [
                    "Chicago",
                    "Houston",
                    "San Antonio",
                    "Dallas"
                ]
            },
            {
                name: "America/New_York",
                mainCities: [
                    "New York City",
                    "Brooklyn",
                    "Queens",
                    "Philadelphia"
                ]
            }
        ]
    },
    {
        code: "CA",
        name: "Canada",
        flag: "🇨🇦",
        dialCode: "+1",
        currency: "CAD",
        timezones: [
            {
                name: "America/Cambridge_Bay",
                mainCities: [
                    "Cambridge Bay"
                ]
            },
            {
                name: "America/Vancouver",
                mainCities: [
                    "Vancouver",
                    "Surrey",
                    "Victoria",
                    "Burnaby"
                ]
            },
            {
                name: "America/Whitehorse",
                mainCities: [
                    "Whitehorse",
                    "Fort St. John",
                    "Creston",
                    "Fort Nelson"
                ]
            },
            {
                name: "America/Resolute",
                mainCities: [
                    "Resolute",
                    "Rankin Inlet"
                ]
            },
            {
                name: "America/Regina",
                mainCities: [
                    "Saskatoon",
                    "Regina",
                    "Prince Albert",
                    "Moose Jaw"
                ]
            },
            {
                name: "America/Edmonton",
                mainCities: [
                    "Calgary",
                    "Edmonton",
                    "Lethbridge",
                    "Red Deer"
                ]
            },
            {
                name: "America/Winnipeg",
                mainCities: [
                    "Winnipeg",
                    "Brandon",
                    "Steinbach",
                    "Kenora"
                ]
            },
            {
                name: "America/Atikokan",
                mainCities: [
                    "Atikokan"
                ]
            },
            {
                name: "America/Toronto",
                mainCities: [
                    "Toronto",
                    "Montréal",
                    "Ottawa",
                    "Mississauga"
                ]
            },
            {
                name: "America/Blanc-Sablon",
                mainCities: [
                    "Blanc-Sablon"
                ]
            },
            {
                name: "America/Halifax",
                mainCities: [
                    "Halifax",
                    "Sydney",
                    "Dartmouth",
                    "Moncton"
                ]
            },
            {
                name: "America/St_Johns",
                mainCities: [
                    "St. John's",
                    "Conception Bay South",
                    "Paradise",
                    "Mount Pearl"
                ]
            }
        ]
    },
    {
        code: "GB",
        name: "United Kingdom",
        flag: "🇬🇧",
        dialCode: "+44",
        currency: "GBP",
        timezones: [
            {
                name: "Europe/London",
                mainCities: [
                    "London",
                    "Birmingham",
                    "Glasgow",
                    "Manchester"
                ]
            }
        ]
    },
    {
        code: "DE",
        name: "Germany",
        flag: "🇩🇪",
        dialCode: "+49",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Berlin",
                mainCities: [
                    "Berlin",
                    "Hamburg",
                    "Munich",
                    "Köln"
                ]
            }
        ]
    },
    {
        code: "AF",
        name: "Afghanistan",
        flag: "🇦🇫",
        dialCode: "+93",
        currency: "AFN",
        timezones: [
            {
                name: "Asia/Kabul",
                mainCities: [
                    "Kabul",
                    "Herāt",
                    "Mazār-e Sharīf",
                    "Kandahār"
                ]
            }
        ]
    },
    {
        code: "AX",
        name: "Åland Islands",
        flag: "🇦🇽",
        dialCode: "+35818",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Mariehamn",
                mainCities: [
                    "Mariehamn"
                ]
            }
        ]
    },
    {
        code: "AL",
        name: "Albania",
        flag: "🇦🇱",
        dialCode: "+355",
        currency: "ALL",
        timezones: [
            {
                name: "Europe/Tirane",
                mainCities: [
                    "Tirana",
                    "Durrës",
                    "Vlorë",
                    "Elbasan"
                ]
            }
        ]
    },
    {
        code: "DZ",
        name: "Algeria",
        flag: "🇩🇿",
        dialCode: "+213",
        currency: "DZD",
        timezones: [
            {
                name: "Africa/Algiers",
                mainCities: [
                    "Algiers",
                    "Oran",
                    "Constantine",
                    "Annaba"
                ]
            }
        ]
    },
    {
        code: "AS",
        name: "American Samoa",
        flag: "🇦🇸",
        dialCode: "+1684",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Pago_Pago",
                mainCities: [
                    "Pago Pago"
                ]
            }
        ]
    },
    {
        code: "AD",
        name: "Andorra",
        flag: "🇦🇩",
        dialCode: "+376",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Andorra",
                mainCities: [
                    "Andorra la Vella",
                    "les Escaldes"
                ]
            }
        ]
    },
    {
        code: "AO",
        name: "Angola",
        flag: "🇦🇴",
        dialCode: "+244",
        currency: "AOA",
        timezones: [
            {
                name: "Africa/Luanda",
                mainCities: [
                    "Luanda",
                    "Mulenvos",
                    "Viana",
                    "Kikolo"
                ]
            }
        ]
    },
    {
        code: "AI",
        name: "Anguilla",
        flag: "🇦🇮",
        dialCode: "+1264",
        currency: "XCD",
        timezones: [
            {
                name: "America/Anguilla",
                mainCities: [
                    "The Valley"
                ]
            }
        ]
    },
    {
        code: "AQ",
        name: "Antarctica",
        flag: "🇦🇶",
        dialCode: null,
        currency: null,
        timezones: [
            {
                name: "Antarctica/Palmer",
                mainCities: [
                    "Palmer",
                    "Rothera"
                ]
            },
            {
                name: "Antarctica/Troll",
                mainCities: [
                    "Troll"
                ]
            },
            {
                name: "Antarctica/Syowa",
                mainCities: [
                    "Syowa"
                ]
            },
            {
                name: "Antarctica/Mawson",
                mainCities: [
                    "Mawson",
                    "Vostok"
                ]
            },
            {
                name: "Antarctica/Davis",
                mainCities: [
                    "Davis"
                ]
            },
            {
                name: "Antarctica/Casey",
                mainCities: [
                    "Casey"
                ]
            },
            {
                name: "Antarctica/DumontDUrville",
                mainCities: [
                    "DumontDUrville"
                ]
            },
            {
                name: "Antarctica/McMurdo",
                mainCities: [
                    "McMurdo"
                ]
            }
        ]
    },
    {
        code: "AG",
        name: "Antigua and Barbuda",
        flag: "🇦🇬",
        dialCode: "+1268",
        currency: "XCD",
        timezones: [
            {
                name: "America/Antigua",
                mainCities: [
                    "Saint John’s"
                ]
            }
        ]
    },
    {
        code: "AR",
        name: "Argentina",
        flag: "🇦🇷",
        dialCode: "+54",
        currency: "ARS",
        timezones: [
            {
                name: "America/Argentina/Buenos_Aires",
                mainCities: [
                    "Buenos Aires",
                    "Córdoba",
                    "Rosario",
                    "Mar del Plata"
                ]
            }
        ]
    },
    {
        code: "AM",
        name: "Armenia",
        flag: "🇦🇲",
        dialCode: "+374",
        currency: "AMD",
        timezones: [
            {
                name: "Asia/Yerevan",
                mainCities: [
                    "Yerevan",
                    "Gyumri",
                    "Vanadzor",
                    "Abovyan"
                ]
            }
        ]
    },
    {
        code: "AW",
        name: "Aruba",
        flag: "🇦🇼",
        dialCode: "+297",
        currency: "AWG",
        timezones: [
            {
                name: "America/Aruba",
                mainCities: [
                    "Oranjestad",
                    "Noord",
                    "Tanki Leendert",
                    "Santa Cruz"
                ]
            }
        ]
    },
    {
        code: "AU",
        name: "Australia",
        flag: "🇦🇺",
        dialCode: "+61",
        currency: "AUD",
        timezones: [
            {
                name: "Australia/Perth",
                mainCities: [
                    "Perth",
                    "Mandurah",
                    "Bunbury",
                    "Geraldton"
                ]
            },
            {
                name: "Australia/Eucla",
                mainCities: [
                    "Eucla"
                ]
            },
            {
                name: "Australia/Adelaide",
                mainCities: [
                    "Adelaide",
                    "Adelaide Hills",
                    "Mount Gambier",
                    "Mount Barker"
                ]
            },
            {
                name: "Australia/Darwin",
                mainCities: [
                    "Darwin",
                    "Palmerston",
                    "Alice Springs"
                ]
            },
            {
                name: "Australia/Brisbane",
                mainCities: [
                    "Brisbane",
                    "Gold Coast",
                    "Sunshine Coast",
                    "Logan City"
                ]
            },
            {
                name: "Australia/Sydney",
                mainCities: [
                    "Sydney",
                    "Melbourne",
                    "Newcastle",
                    "Canberra"
                ]
            },
            {
                name: "Australia/Lord_Howe",
                mainCities: [
                    "Lord Howe"
                ]
            }
        ]
    },
    {
        code: "AT",
        name: "Austria",
        flag: "🇦🇹",
        dialCode: "+43",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Vienna",
                mainCities: [
                    "Vienna",
                    "Graz",
                    "Linz",
                    "Salzburg"
                ]
            }
        ]
    },
    {
        code: "AZ",
        name: "Azerbaijan",
        flag: "🇦🇿",
        dialCode: "+994",
        currency: "AZN",
        timezones: [
            {
                name: "Asia/Baku",
                mainCities: [
                    "Baku",
                    "Sumgayit",
                    "Ganja",
                    "Khirdalan"
                ]
            }
        ]
    },
    {
        code: "BS",
        name: "Bahamas",
        flag: "🇧🇸",
        dialCode: "+1242",
        currency: "BSD",
        timezones: [
            {
                name: "America/Nassau",
                mainCities: [
                    "Nassau",
                    "Lucaya",
                    "Freeport",
                    "Killarney"
                ]
            }
        ]
    },
    {
        code: "BH",
        name: "Bahrain",
        flag: "🇧🇭",
        dialCode: "+973",
        currency: "BHD",
        timezones: [
            {
                name: "Asia/Bahrain",
                mainCities: [
                    "Al Muharraq",
                    "Manama",
                    "Madīnat Ḩamad",
                    "Ar Rifā‘"
                ]
            }
        ]
    },
    {
        code: "BD",
        name: "Bangladesh",
        flag: "🇧🇩",
        dialCode: "+880",
        currency: "BDT",
        timezones: [
            {
                name: "Asia/Dhaka",
                mainCities: [
                    "Dhaka",
                    "Chattogram",
                    "Gazipur",
                    "Khulna"
                ]
            }
        ]
    },
    {
        code: "BB",
        name: "Barbados",
        flag: "🇧🇧",
        dialCode: "+1246",
        currency: "BBD",
        timezones: [
            {
                name: "America/Barbados",
                mainCities: [
                    "Bridgetown"
                ]
            }
        ]
    },
    {
        code: "BY",
        name: "Belarus",
        flag: "🇧🇾",
        dialCode: "+375",
        currency: "BYN",
        timezones: [
            {
                name: "Europe/Minsk",
                mainCities: [
                    "Minsk",
                    "Homyel'",
                    "Hrodna",
                    "Viciebsk"
                ]
            }
        ]
    },
    {
        code: "BZ",
        name: "Belize",
        flag: "🇧🇿",
        dialCode: "+501",
        currency: "BZD",
        timezones: [
            {
                name: "America/Belize",
                mainCities: [
                    "Belize City",
                    "San Ignacio",
                    "San Pedro",
                    "Orange Walk"
                ]
            }
        ]
    },
    {
        code: "BM",
        name: "Bermuda",
        flag: "🇧🇲",
        dialCode: "+1441",
        currency: "BMD",
        timezones: [
            {
                name: "Atlantic/Bermuda",
                mainCities: [
                    "Hamilton"
                ]
            }
        ]
    },
    {
        code: "BT",
        name: "Bhutan",
        flag: "🇧🇹",
        dialCode: "+975",
        currency: "BTN",
        timezones: [
            {
                name: "Asia/Thimphu",
                mainCities: [
                    "Thimphu",
                    "Phuntsholing",
                    "Tsirang",
                    "Punākha"
                ]
            }
        ]
    },
    {
        code: "BO",
        name: "Bolivia",
        flag: "🇧🇴",
        dialCode: "+591",
        currency: "BOB",
        timezones: [
            {
                name: "America/La_Paz",
                mainCities: [
                    "La Paz",
                    "Santa Cruz de la Sierra",
                    "El Alto",
                    "Cochabamba"
                ]
            }
        ]
    },
    {
        code: "BA",
        name: "Bosnia and Herzegovina",
        flag: "🇧🇦",
        dialCode: "+387",
        currency: "BAM",
        timezones: [
            {
                name: "Europe/Sarajevo",
                mainCities: [
                    "Sarajevo",
                    "Banja Luka",
                    "Zenica",
                    "Tuzla"
                ]
            }
        ]
    },
    {
        code: "BW",
        name: "Botswana",
        flag: "🇧🇼",
        dialCode: "+267",
        currency: "BWP",
        timezones: [
            {
                name: "Africa/Gaborone",
                mainCities: [
                    "Gaborone",
                    "Francistown",
                    "Mogoditshane",
                    "Maun"
                ]
            }
        ]
    },
    {
        code: "BV",
        name: "Bouvet Island",
        flag: "🇧🇻",
        dialCode: "+47",
        currency: null,
        timezones: []
    },
    {
        code: "BR",
        name: "Brazil",
        flag: "🇧🇷",
        dialCode: "+55",
        currency: "BRL",
        timezones: [
            {
                name: "America/Rio_Branco",
                mainCities: [
                    "Rio Branco",
                    "Cruzeiro do Sul",
                    "Sena Madureira",
                    "Benjamin Constant"
                ]
            },
            {
                name: "America/Manaus",
                mainCities: [
                    "Manaus",
                    "Campo Grande",
                    "Cuiabá",
                    "Porto Velho"
                ]
            },
            {
                name: "America/Sao_Paulo",
                mainCities: [
                    "São Paulo",
                    "Rio de Janeiro",
                    "Belo Horizonte",
                    "Salvador"
                ]
            },
            {
                name: "America/Noronha",
                mainCities: [
                    "Noronha"
                ]
            }
        ]
    },
    {
        code: "IO",
        name: "British Indian Ocean Territory",
        flag: "🇮🇴",
        dialCode: "+246",
        currency: "USD",
        timezones: [
            {
                name: "Indian/Chagos",
                mainCities: [
                    "Chagos"
                ]
            }
        ]
    },
    {
        code: "VG",
        name: "British Virgin Islands",
        flag: "🇻🇬",
        dialCode: "+1284",
        currency: "USD",
        timezones: [
            {
                name: "America/Tortola",
                mainCities: [
                    "Road Town"
                ]
            }
        ]
    },
    {
        code: "BN",
        name: "Brunei",
        flag: "🇧🇳",
        dialCode: "+673",
        currency: "BND",
        timezones: [
            {
                name: "Asia/Brunei",
                mainCities: [
                    "Bandar Seri Begawan",
                    "Sengkurong",
                    "Mentiri",
                    "Kuala Belait"
                ]
            }
        ]
    },
    {
        code: "BG",
        name: "Bulgaria",
        flag: "🇧🇬",
        dialCode: "+359",
        currency: "BGN",
        timezones: [
            {
                name: "Europe/Sofia",
                mainCities: [
                    "Sofia",
                    "Plovdiv",
                    "Varna",
                    "Burgas"
                ]
            }
        ]
    },
    {
        code: "BI",
        name: "Burundi",
        flag: "🇧🇮",
        dialCode: "+257",
        currency: "BIF",
        timezones: [
            {
                name: "Africa/Bujumbura",
                mainCities: [
                    "Bujumbura",
                    "Gitega",
                    "Ngozi",
                    "Mpanda"
                ]
            }
        ]
    },
    {
        code: "KH",
        name: "Cambodia",
        flag: "🇰🇭",
        dialCode: "+855",
        currency: "KHR",
        timezones: [
            {
                name: "Asia/Phnom_Penh",
                mainCities: [
                    "Phnom Penh",
                    "Takeo",
                    "Siem Reap",
                    "Battambang"
                ]
            }
        ]
    },
    {
        code: "CV",
        name: "Cape Verde",
        flag: "🇨🇻",
        dialCode: "+238",
        currency: "CVE",
        timezones: [
            {
                name: "Atlantic/Cape_Verde",
                mainCities: [
                    "Praia",
                    "Mindelo",
                    "Espargos",
                    "Assomada"
                ]
            }
        ]
    },
    {
        code: "BQ",
        name: "Caribbean Netherlands",
        flag: "",
        dialCode: "+599",
        currency: "USD",
        timezones: [
            {
                name: "America/Kralendijk",
                mainCities: [
                    "Kralendijk"
                ]
            }
        ]
    },
    {
        code: "KY",
        name: "Cayman Islands",
        flag: "🇰🇾",
        dialCode: "+1345",
        currency: "KYD",
        timezones: [
            {
                name: "America/Cayman",
                mainCities: [
                    "George Town",
                    "West Bay"
                ]
            }
        ]
    },
    {
        code: "CF",
        name: "Central African Republic",
        flag: "🇨🇫",
        dialCode: "+236",
        currency: "XAF",
        timezones: [
            {
                name: "Africa/Bangui",
                mainCities: [
                    "Bangui",
                    "Bimbo",
                    "Bégoua",
                    "Carnot"
                ]
            }
        ]
    },
    {
        code: "TD",
        name: "Chad",
        flag: "🇹🇩",
        dialCode: "+235",
        currency: "XAF",
        timezones: [
            {
                name: "Africa/Ndjamena",
                mainCities: [
                    "N'Djamena",
                    "Moundou",
                    "Abéché",
                    "Sarh"
                ]
            }
        ]
    },
    {
        code: "CL",
        name: "Chile",
        flag: "🇨🇱",
        dialCode: "+56",
        currency: "CLP",
        timezones: [
            {
                name: "Pacific/Easter",
                mainCities: [
                    "Easter"
                ]
            },
            {
                name: "America/Santiago",
                mainCities: [
                    "Santiago",
                    "Puente Alto",
                    "Maipú",
                    "Antofagasta"
                ]
            },
            {
                name: "America/Punta_Arenas",
                mainCities: [
                    "Punta Arenas",
                    "Coyhaique",
                    "Puerto Natales",
                    "Puerto Aysén"
                ]
            }
        ]
    },
    {
        code: "CN",
        name: "China",
        flag: "🇨🇳",
        dialCode: "+86",
        currency: "CNY",
        timezones: [
            {
                name: "Asia/Urumqi",
                mainCities: [
                    "Ürümqi",
                    "Huocheng",
                    "Artux",
                    "Ghulja"
                ]
            },
            {
                name: "Asia/Shanghai",
                mainCities: [
                    "Shanghai",
                    "Chongqing",
                    "Chengdu",
                    "Beijing"
                ]
            }
        ]
    },
    {
        code: "CX",
        name: "Christmas Island",
        flag: "🇨🇽",
        dialCode: "+61",
        currency: "AUD",
        timezones: [
            {
                name: "Indian/Christmas",
                mainCities: [
                    "Flying Fish Cove"
                ]
            }
        ]
    },
    {
        code: "CC",
        name: "Cocos (Keeling) Islands",
        flag: "🇨🇨",
        dialCode: "+61",
        currency: "AUD",
        timezones: [
            {
                name: "Indian/Cocos",
                mainCities: [
                    "West Island"
                ]
            }
        ]
    },
    {
        code: "CO",
        name: "Colombia",
        flag: "🇨🇴",
        dialCode: "+57",
        currency: "COP",
        timezones: [
            {
                name: "America/Bogota",
                mainCities: [
                    "Bogotá",
                    "Cali",
                    "Medellín",
                    "Barranquilla"
                ]
            }
        ]
    },
    {
        code: "KM",
        name: "Comoros",
        flag: "🇰🇲",
        dialCode: "+269",
        currency: "KMF",
        timezones: [
            {
                name: "Indian/Comoro",
                mainCities: [
                    "Moroni",
                    "Moutsamoudou",
                    "Fomboni"
                ]
            }
        ]
    },
    {
        code: "CK",
        name: "Cook Islands",
        flag: "🇨🇰",
        dialCode: "+682",
        currency: "CKD",
        timezones: [
            {
                name: "Pacific/Rarotonga",
                mainCities: [
                    "Avarua"
                ]
            }
        ]
    },
    {
        code: "CR",
        name: "Costa Rica",
        flag: "🇨🇷",
        dialCode: "+506",
        currency: "CRC",
        timezones: [
            {
                name: "America/Costa_Rica",
                mainCities: [
                    "San José",
                    "Limón",
                    "Alajuela",
                    "Liberia"
                ]
            }
        ]
    },
    {
        code: "HR",
        name: "Croatia",
        flag: "🇭🇷",
        dialCode: "+385",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Zagreb",
                mainCities: [
                    "Zagreb",
                    "Split",
                    "Rijeka",
                    "Osijek"
                ]
            }
        ]
    },
    {
        code: "CU",
        name: "Cuba",
        flag: "🇨🇺",
        dialCode: "+53",
        currency: "CUC",
        timezones: [
            {
                name: "America/Havana",
                mainCities: [
                    "Havana",
                    "Santiago de Cuba",
                    "Camagüey",
                    "Holguín"
                ]
            }
        ]
    },
    {
        code: "CW",
        name: "Curaçao",
        flag: "🇨🇼",
        dialCode: "+599",
        currency: "ANG",
        timezones: [
            {
                name: "America/Curacao",
                mainCities: [
                    "Willemstad",
                    "Bandariba"
                ]
            }
        ]
    },
    {
        code: "CY",
        name: "Cyprus",
        flag: "🇨🇾",
        dialCode: "+357",
        currency: "EUR",
        timezones: [
            {
                name: "Asia/Nicosia",
                mainCities: [
                    "Nicosia",
                    "Limassol",
                    "Larnaca",
                    "Stróvolos"
                ]
            }
        ]
    },
    {
        code: "CZ",
        name: "Czechia",
        flag: "🇨🇿",
        dialCode: "+420",
        currency: "CZK",
        timezones: [
            {
                name: "Europe/Prague",
                mainCities: [
                    "Prague",
                    "Brno",
                    "Ostrava",
                    "Pilsen"
                ]
            }
        ]
    },
    {
        code: "DK",
        name: "Denmark",
        flag: "🇩🇰",
        dialCode: "+45",
        currency: "DKK",
        timezones: [
            {
                name: "Europe/Copenhagen",
                mainCities: [
                    "Copenhagen",
                    "Århus",
                    "Odense",
                    "Aalborg"
                ]
            }
        ]
    },
    {
        code: "DJ",
        name: "Djibouti",
        flag: "🇩🇯",
        dialCode: "+253",
        currency: "DJF",
        timezones: [
            {
                name: "Africa/Djibouti",
                mainCities: [
                    "Djibouti",
                    "Balbala",
                    "Ali Sabih",
                    "Dikhil"
                ]
            }
        ]
    },
    {
        code: "DM",
        name: "Dominica",
        flag: "🇩🇲",
        dialCode: "+1767",
        currency: "XCD",
        timezones: [
            {
                name: "America/Dominica",
                mainCities: [
                    "Roseau"
                ]
            }
        ]
    },
    {
        code: "DO",
        name: "Dominican Republic",
        flag: "🇩🇴",
        dialCode: "+1",
        currency: "DOP",
        timezones: [
            {
                name: "America/Santo_Domingo",
                mainCities: [
                    "Santo Domingo",
                    "Santiago de los Caballeros",
                    "Santo Domingo Oeste",
                    "Santo Domingo Este"
                ]
            }
        ]
    },
    {
        code: "CD",
        name: "DR Congo",
        flag: "🇨🇩",
        dialCode: "+243",
        currency: "CDF",
        timezones: [
            {
                name: "Africa/Kinshasa",
                mainCities: [
                    "Kinshasa",
                    "Kikwit",
                    "Masina",
                    "Mbandaka"
                ]
            },
            {
                name: "Africa/Lubumbashi",
                mainCities: [
                    "Lubumbashi",
                    "Mbuji-Mayi",
                    "Kisangani",
                    "Kananga"
                ]
            }
        ]
    },
    {
        code: "EC",
        name: "Ecuador",
        flag: "🇪🇨",
        dialCode: "+593",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Galapagos",
                mainCities: [
                    "Galapagos"
                ]
            },
            {
                name: "America/Guayaquil",
                mainCities: [
                    "Quito",
                    "Guayaquil",
                    "Cuenca",
                    "Santo Domingo de los Colorados"
                ]
            }
        ]
    },
    {
        code: "EG",
        name: "Egypt",
        flag: "🇪🇬",
        dialCode: "+20",
        currency: "EGP",
        timezones: [
            {
                name: "Africa/Cairo",
                mainCities: [
                    "Cairo",
                    "Alexandria",
                    "Giza",
                    "Shubrā al Khaymah"
                ]
            }
        ]
    },
    {
        code: "SV",
        name: "El Salvador",
        flag: "🇸🇻",
        dialCode: "+503",
        currency: "USD",
        timezones: [
            {
                name: "America/El_Salvador",
                mainCities: [
                    "San Salvador",
                    "Soyapango",
                    "San Miguel",
                    "Santa Ana"
                ]
            }
        ]
    },
    {
        code: "GQ",
        name: "Equatorial Guinea",
        flag: "🇬🇶",
        dialCode: "+240",
        currency: "XAF",
        timezones: [
            {
                name: "Africa/Malabo",
                mainCities: [
                    "Bata",
                    "Malabo",
                    "Ebebiyin",
                    "Añisoc"
                ]
            }
        ]
    },
    {
        code: "ER",
        name: "Eritrea",
        flag: "🇪🇷",
        dialCode: "+291",
        currency: "ERN",
        timezones: [
            {
                name: "Africa/Asmara",
                mainCities: [
                    "Asmara",
                    "Keren",
                    "Himora",
                    "Af’abet"
                ]
            }
        ]
    },
    {
        code: "EE",
        name: "Estonia",
        flag: "🇪🇪",
        dialCode: "+372",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Tallinn",
                mainCities: [
                    "Tallinn",
                    "Tartu",
                    "Narva",
                    "Pärnu"
                ]
            }
        ]
    },
    {
        code: "SZ",
        name: "Eswatini",
        flag: "🇸🇿",
        dialCode: "+268",
        currency: "SZL",
        timezones: [
            {
                name: "Africa/Mbabane",
                mainCities: [
                    "Manzini",
                    "Mbabane",
                    "Lobamba"
                ]
            }
        ]
    },
    {
        code: "ET",
        name: "Ethiopia",
        flag: "🇪🇹",
        dialCode: "+251",
        currency: "ETB",
        timezones: [
            {
                name: "Africa/Addis_Ababa",
                mainCities: [
                    "Addis Ababa",
                    "Jijiga",
                    "Gonder",
                    "Mek'ele"
                ]
            }
        ]
    },
    {
        code: "FK",
        name: "Falkland Islands",
        flag: "🇫🇰",
        dialCode: "+500",
        currency: "FKP",
        timezones: [
            {
                name: "Atlantic/Stanley",
                mainCities: [
                    "Stanley"
                ]
            }
        ]
    },
    {
        code: "FO",
        name: "Faroe Islands",
        flag: "🇫🇴",
        dialCode: "+298",
        currency: "DKK",
        timezones: [
            {
                name: "Atlantic/Faroe",
                mainCities: [
                    "Tórshavn"
                ]
            }
        ]
    },
    {
        code: "FJ",
        name: "Fiji",
        flag: "🇫🇯",
        dialCode: "+679",
        currency: "FJD",
        timezones: [
            {
                name: "Pacific/Fiji",
                mainCities: [
                    "Nasinu",
                    "Suva",
                    "Lautoka",
                    "Nadi"
                ]
            }
        ]
    },
    {
        code: "FI",
        name: "Finland",
        flag: "🇫🇮",
        dialCode: "+358",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Helsinki",
                mainCities: [
                    "Helsinki",
                    "Espoo",
                    "Tampere",
                    "Vantaa"
                ]
            }
        ]
    },
    {
        code: "GF",
        name: "French Guiana",
        flag: "🇬🇫",
        dialCode: "+594",
        currency: "EUR",
        timezones: [
            {
                name: "America/Cayenne",
                mainCities: [
                    "Cayenne",
                    "Matoury",
                    "Saint-Laurent-du-Maroni",
                    "Kourou"
                ]
            }
        ]
    },
    {
        code: "PF",
        name: "French Polynesia",
        flag: "🇵🇫",
        dialCode: "+689",
        currency: "XPF",
        timezones: [
            {
                name: "Pacific/Tahiti",
                mainCities: [
                    "Faaa",
                    "Papeete",
                    "Punaauia"
                ]
            },
            {
                name: "Pacific/Marquesas",
                mainCities: [
                    "Marquesas"
                ]
            },
            {
                name: "Pacific/Gambier",
                mainCities: [
                    "Gambier"
                ]
            }
        ]
    },
    {
        code: "TF",
        name: "French Southern and Antarctic Lands",
        flag: "🇹🇫",
        dialCode: "+262",
        currency: "EUR",
        timezones: [
            {
                name: "Indian/Kerguelen",
                mainCities: [
                    "Port-aux-Français"
                ]
            }
        ]
    },
    {
        code: "GM",
        name: "Gambia",
        flag: "🇬🇲",
        dialCode: "+220",
        currency: "GMD",
        timezones: [
            {
                name: "Africa/Banjul",
                mainCities: [
                    "Serekunda",
                    "Brikama",
                    "Sukuta",
                    "Talinding"
                ]
            }
        ]
    },
    {
        code: "GE",
        name: "Georgia",
        flag: "🇬🇪",
        dialCode: "+995",
        currency: "GEL",
        timezones: [
            {
                name: "Asia/Tbilisi",
                mainCities: [
                    "Tbilisi",
                    "Batumi",
                    "Kutaisi",
                    "Rustavi"
                ]
            }
        ]
    },
    {
        code: "GI",
        name: "Gibraltar",
        flag: "🇬🇮",
        dialCode: "+350",
        currency: "GIP",
        timezones: [
            {
                name: "Europe/Gibraltar",
                mainCities: [
                    "Gibraltar"
                ]
            }
        ]
    },
    {
        code: "GR",
        name: "Greece",
        flag: "🇬🇷",
        dialCode: "+30",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Athens",
                mainCities: [
                    "Athens",
                    "Thessaloníki",
                    "Pátra",
                    "Piraeus"
                ]
            }
        ]
    },
    {
        code: "GL",
        name: "Greenland",
        flag: "🇬🇱",
        dialCode: "+299",
        currency: "DKK",
        timezones: [
            {
                name: "America/Thule",
                mainCities: [
                    "Thule"
                ]
            },
            {
                name: "America/Nuuk",
                mainCities: [
                    "Nuuk",
                    "Scoresbysund"
                ]
            },
            {
                name: "America/Danmarkshavn",
                mainCities: [
                    "Danmarkshavn"
                ]
            }
        ]
    },
    {
        code: "GD",
        name: "Grenada",
        flag: "🇬🇩",
        dialCode: "+1473",
        currency: "XCD",
        timezones: [
            {
                name: "America/Grenada",
                mainCities: [
                    "Saint George's"
                ]
            }
        ]
    },
    {
        code: "GP",
        name: "Guadeloupe",
        flag: "🇬🇵",
        dialCode: "+590",
        currency: "EUR",
        timezones: [
            {
                name: "America/Guadeloupe",
                mainCities: [
                    "Les Abymes",
                    "Baie-Mahault",
                    "Le Gosier",
                    "Petit-Bourg"
                ]
            }
        ]
    },
    {
        code: "GU",
        name: "Guam",
        flag: "🇬🇺",
        dialCode: "+1671",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Guam",
                mainCities: [
                    "Dededo Village",
                    "Yigo Village",
                    "Tamuning-Tumon-Harmon Village",
                    "Mangilao Village"
                ]
            }
        ]
    },
    {
        code: "GT",
        name: "Guatemala",
        flag: "🇬🇹",
        dialCode: "+502",
        currency: "GTQ",
        timezones: [
            {
                name: "America/Guatemala",
                mainCities: [
                    "Guatemala City",
                    "Villa Nueva",
                    "Mixco",
                    "Cobán"
                ]
            }
        ]
    },
    {
        code: "GG",
        name: "Guernsey",
        flag: "🇬🇬",
        dialCode: "+44",
        currency: "GBP",
        timezones: [
            {
                name: "Europe/Guernsey",
                mainCities: [
                    "Saint Peter Port"
                ]
            }
        ]
    },
    {
        code: "GW",
        name: "Guinea-Bissau",
        flag: "🇬🇼",
        dialCode: "+245",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Bissau",
                mainCities: [
                    "Bissau",
                    "Gabú",
                    "Contumo",
                    "Reino de Bandim"
                ]
            }
        ]
    },
    {
        code: "GY",
        name: "Guyana",
        flag: "🇬🇾",
        dialCode: "+592",
        currency: "GYD",
        timezones: [
            {
                name: "America/Guyana",
                mainCities: [
                    "Georgetown",
                    "Linden",
                    "New Amsterdam"
                ]
            }
        ]
    },
    {
        code: "HT",
        name: "Haiti",
        flag: "🇭🇹",
        dialCode: "+509",
        currency: "HTG",
        timezones: [
            {
                name: "America/Port-au-Prince",
                mainCities: [
                    "Port-au-Prince",
                    "Carrefour",
                    "Delmas",
                    "Pétionville"
                ]
            }
        ]
    },
    {
        code: "HM",
        name: "Heard Island and McDonald Islands",
        flag: "🇭🇲",
        dialCode: null,
        currency: null,
        timezones: []
    },
    {
        code: "HN",
        name: "Honduras",
        flag: "🇭🇳",
        dialCode: "+504",
        currency: "HNL",
        timezones: [
            {
                name: "America/Tegucigalpa",
                mainCities: [
                    "Tegucigalpa",
                    "San Pedro Sula",
                    "Danlí",
                    "La Ceiba"
                ]
            }
        ]
    },
    {
        code: "HK",
        name: "Hong Kong",
        flag: "🇭🇰",
        dialCode: "+852",
        currency: "HKD",
        timezones: [
            {
                name: "Asia/Hong_Kong",
                mainCities: [
                    "Hong Kong",
                    "Victoria",
                    "Tuen Mun",
                    "Sha Tin"
                ]
            }
        ]
    },
    {
        code: "HU",
        name: "Hungary",
        flag: "🇭🇺",
        dialCode: "+36",
        currency: "HUF",
        timezones: [
            {
                name: "Europe/Budapest",
                mainCities: [
                    "Budapest",
                    "Debrecen",
                    "Szeged",
                    "Miskolc"
                ]
            }
        ]
    },
    {
        code: "IS",
        name: "Iceland",
        flag: "🇮🇸",
        dialCode: "+354",
        currency: "ISK",
        timezones: [
            {
                name: "Atlantic/Reykjavik",
                mainCities: [
                    "Reykjavík",
                    "Kópavogur",
                    "Hafnarfjörður",
                    "Reykjanesbær"
                ]
            }
        ]
    },
    {
        code: "IN",
        name: "India",
        flag: "🇮🇳",
        dialCode: "+91",
        currency: "INR",
        timezones: [
            {
                name: "Asia/Kolkata",
                mainCities: [
                    "Mumbai",
                    "Delhi",
                    "Bengaluru",
                    "Hyderabad"
                ]
            }
        ]
    },
    {
        code: "ID",
        name: "Indonesia",
        flag: "🇮🇩",
        dialCode: "+62",
        currency: "IDR",
        timezones: [
            {
                name: "Asia/Jakarta",
                mainCities: [
                    "Jakarta",
                    "Surabaya",
                    "Bekasi",
                    "Bandung"
                ]
            },
            {
                name: "Asia/Makassar",
                mainCities: [
                    "Makassar",
                    "Samarinda",
                    "Balikpapan",
                    "Denpasar"
                ]
            },
            {
                name: "Asia/Jayapura",
                mainCities: [
                    "Jayapura",
                    "Ambon",
                    "Sorong",
                    "Ternate"
                ]
            }
        ]
    },
    {
        code: "IR",
        name: "Iran",
        flag: "🇮🇷",
        dialCode: "+98",
        currency: "IRR",
        timezones: [
            {
                name: "Asia/Tehran",
                mainCities: [
                    "Tehran",
                    "Mashhad",
                    "Isfahan",
                    "Karaj"
                ]
            }
        ]
    },
    {
        code: "IQ",
        name: "Iraq",
        flag: "🇮🇶",
        dialCode: "+964",
        currency: "IQD",
        timezones: [
            {
                name: "Asia/Baghdad",
                mainCities: [
                    "Baghdad",
                    "Mosul",
                    "Erbil",
                    "Basrah"
                ]
            }
        ]
    },
    {
        code: "IE",
        name: "Ireland",
        flag: "🇮🇪",
        dialCode: "+353",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Dublin",
                mainCities: [
                    "Dublin",
                    "Cork",
                    "Limerick",
                    "Galway"
                ]
            }
        ]
    },
    {
        code: "IM",
        name: "Isle of Man",
        flag: "🇮🇲",
        dialCode: "+44",
        currency: "GBP",
        timezones: [
            {
                name: "Europe/Isle_of_Man",
                mainCities: [
                    "Douglas"
                ]
            }
        ]
    },
    {
        code: "IL",
        name: "Israel",
        flag: "🇮🇱",
        dialCode: "+972",
        currency: "ILS",
        timezones: [
            {
                name: "Asia/Jerusalem",
                mainCities: [
                    "Jerusalem",
                    "Tel Aviv",
                    "Haifa",
                    "Petaẖ Tiqva"
                ]
            }
        ]
    },
    {
        code: "IT",
        name: "Italy",
        flag: "🇮🇹",
        dialCode: "+39",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Rome",
                mainCities: [
                    "Rome",
                    "Milan",
                    "Naples",
                    "Turin"
                ]
            }
        ]
    },
    {
        code: "JM",
        name: "Jamaica",
        flag: "🇯🇲",
        dialCode: "+1876",
        currency: "JMD",
        timezones: [
            {
                name: "America/Jamaica",
                mainCities: [
                    "Kingston",
                    "Spanish Town",
                    "Portmore",
                    "Montego Bay"
                ]
            }
        ]
    },
    {
        code: "JP",
        name: "Japan",
        flag: "🇯🇵",
        dialCode: "+81",
        currency: "JPY",
        timezones: [
            {
                name: "Asia/Tokyo",
                mainCities: [
                    "Tokyo",
                    "Yokohama",
                    "Osaka",
                    "Nagoya"
                ]
            }
        ]
    },
    {
        code: "JE",
        name: "Jersey",
        flag: "🇯🇪",
        dialCode: "+44",
        currency: "GBP",
        timezones: [
            {
                name: "Europe/Jersey",
                mainCities: [
                    "Saint Helier"
                ]
            }
        ]
    },
    {
        code: "JO",
        name: "Jordan",
        flag: "🇯🇴",
        dialCode: "+962",
        currency: "JOD",
        timezones: [
            {
                name: "Asia/Amman",
                mainCities: [
                    "Amman",
                    "Zarqa",
                    "Irbid",
                    "Russeifa"
                ]
            }
        ]
    },
    {
        code: "KZ",
        name: "Kazakhstan",
        flag: "🇰🇿",
        dialCode: "+7",
        currency: "KZT",
        timezones: [
            {
                name: "Asia/Almaty",
                mainCities: [
                    "Almaty",
                    "Astana",
                    "Shymkent",
                    "Aktobe"
                ]
            }
        ]
    },
    {
        code: "KE",
        name: "Kenya",
        flag: "🇰🇪",
        dialCode: "+254",
        currency: "KES",
        timezones: [
            {
                name: "Africa/Nairobi",
                mainCities: [
                    "Nairobi",
                    "Kakamega",
                    "Mombasa",
                    "Nakuru"
                ]
            }
        ]
    },
    {
        code: "KI",
        name: "Kiribati",
        flag: "🇰🇮",
        dialCode: "+686",
        currency: "AUD",
        timezones: [
            {
                name: "Pacific/Tarawa",
                mainCities: [
                    "Tarawa"
                ]
            },
            {
                name: "Pacific/Kanton",
                mainCities: [
                    "Kanton"
                ]
            },
            {
                name: "Pacific/Kiritimati",
                mainCities: [
                    "Kiritimati"
                ]
            }
        ]
    },
    {
        code: "XK",
        name: "Kosovo",
        flag: "🇽🇰",
        dialCode: "+383",
        currency: "EUR",
        timezones: []
    },
    {
        code: "KW",
        name: "Kuwait",
        flag: "🇰🇼",
        dialCode: "+965",
        currency: "KWD",
        timezones: [
            {
                name: "Asia/Kuwait",
                mainCities: [
                    "Al Aḩmadī",
                    "Ḩawallī",
                    "Şabāḩ as Sālim",
                    "Al Farwānīyah"
                ]
            }
        ]
    },
    {
        code: "KG",
        name: "Kyrgyzstan",
        flag: "🇰🇬",
        dialCode: "+996",
        currency: "KGS",
        timezones: [
            {
                name: "Asia/Bishkek",
                mainCities: [
                    "Bishkek",
                    "Osh",
                    "Manas",
                    "Karakol"
                ]
            }
        ]
    },
    {
        code: "LA",
        name: "Laos",
        flag: "🇱🇦",
        dialCode: "+856",
        currency: "LAK",
        timezones: [
            {
                name: "Asia/Vientiane",
                mainCities: [
                    "Vientiane",
                    "Savannakhet",
                    "Thakhèk",
                    "Pakse"
                ]
            }
        ]
    },
    {
        code: "LV",
        name: "Latvia",
        flag: "🇱🇻",
        dialCode: "+371",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Riga",
                mainCities: [
                    "Riga",
                    "Daugavpils",
                    "Liepāja",
                    "Jelgava"
                ]
            }
        ]
    },
    {
        code: "LB",
        name: "Lebanon",
        flag: "🇱🇧",
        dialCode: "+961",
        currency: "LBP",
        timezones: [
            {
                name: "Asia/Beirut",
                mainCities: [
                    "Beirut",
                    "Tripoli",
                    "Sidon",
                    "Tyre"
                ]
            }
        ]
    },
    {
        code: "LS",
        name: "Lesotho",
        flag: "🇱🇸",
        dialCode: "+266",
        currency: "LSL",
        timezones: [
            {
                name: "Africa/Maseru",
                mainCities: [
                    "Maseru",
                    "Maputsoe",
                    "Mohale's Hoek",
                    "Mafeteng"
                ]
            }
        ]
    },
    {
        code: "LY",
        name: "Libya",
        flag: "🇱🇾",
        dialCode: "+218",
        currency: "LYD",
        timezones: [
            {
                name: "Africa/Tripoli",
                mainCities: [
                    "Tripoli",
                    "Benghazi",
                    "Misratah",
                    "Zliten"
                ]
            }
        ]
    },
    {
        code: "LI",
        name: "Liechtenstein",
        flag: "🇱🇮",
        dialCode: "+423",
        currency: "CHF",
        timezones: [
            {
                name: "Europe/Vaduz",
                mainCities: [
                    "Vaduz"
                ]
            }
        ]
    },
    {
        code: "LT",
        name: "Lithuania",
        flag: "🇱🇹",
        dialCode: "+370",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Vilnius",
                mainCities: [
                    "Vilnius",
                    "Kaunas",
                    "Klaipėda",
                    "Šiauliai"
                ]
            }
        ]
    },
    {
        code: "LU",
        name: "Luxembourg",
        flag: "🇱🇺",
        dialCode: "+352",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Luxembourg",
                mainCities: [
                    "Luxembourg",
                    "Esch-sur-Alzette",
                    "Dudelange"
                ]
            }
        ]
    },
    {
        code: "MO",
        name: "Macau",
        flag: "🇲🇴",
        dialCode: "+853",
        currency: "MOP",
        timezones: [
            {
                name: "Asia/Macau",
                mainCities: [
                    "Macau",
                    "Taipa",
                    "Sé",
                    "Luhuan"
                ]
            }
        ]
    },
    {
        code: "MG",
        name: "Madagascar",
        flag: "🇲🇬",
        dialCode: "+261",
        currency: "MGA",
        timezones: [
            {
                name: "Indian/Antananarivo",
                mainCities: [
                    "Antananarivo",
                    "Toamasina",
                    "Antsirabe",
                    "Mahajanga"
                ]
            }
        ]
    },
    {
        code: "MW",
        name: "Malawi",
        flag: "🇲🇼",
        dialCode: "+265",
        currency: "MWK",
        timezones: [
            {
                name: "Africa/Blantyre",
                mainCities: [
                    "Lilongwe",
                    "Blantyre",
                    "Mzuzu",
                    "Zomba"
                ]
            }
        ]
    },
    {
        code: "MY",
        name: "Malaysia",
        flag: "🇲🇾",
        dialCode: "+60",
        currency: "MYR",
        timezones: [
            {
                name: "Asia/Kuala_Lumpur",
                mainCities: [
                    "Kuala Lumpur",
                    "Johor Bahru",
                    "Kampung Baru Subang",
                    "Petaling Jaya"
                ]
            }
        ]
    },
    {
        code: "MV",
        name: "Maldives",
        flag: "🇲🇻",
        dialCode: "+960",
        currency: "MVR",
        timezones: [
            {
                name: "Indian/Maldives",
                mainCities: [
                    "Male"
                ]
            }
        ]
    },
    {
        code: "ML",
        name: "Mali",
        flag: "🇲🇱",
        dialCode: "+223",
        currency: "XOF",
        timezones: [
            {
                name: "Africa/Bamako",
                mainCities: [
                    "Bamako",
                    "Sikasso",
                    "Koutiala",
                    "Ségou"
                ]
            }
        ]
    },
    {
        code: "MT",
        name: "Malta",
        flag: "🇲🇹",
        dialCode: "+356",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Malta",
                mainCities: [
                    "San Pawl il-Baħar",
                    "Birkirkara",
                    "Mosta",
                    "Sliema"
                ]
            }
        ]
    },
    {
        code: "MH",
        name: "Marshall Islands",
        flag: "🇲🇭",
        dialCode: "+692",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Majuro",
                mainCities: [
                    "Majuro",
                    "Dalap-Uliga-Dorrit",
                    "Kwajalein"
                ]
            }
        ]
    },
    {
        code: "MQ",
        name: "Martinique",
        flag: "🇲🇶",
        dialCode: "+596",
        currency: "EUR",
        timezones: [
            {
                name: "America/Martinique",
                mainCities: [
                    "Fort-de-France",
                    "Le Lamentin",
                    "Le Robert",
                    "Sainte-Marie"
                ]
            }
        ]
    },
    {
        code: "MR",
        name: "Mauritania",
        flag: "🇲🇷",
        dialCode: "+222",
        currency: "MRU",
        timezones: [
            {
                name: "Africa/Nouakchott",
                mainCities: [
                    "Nouakchott",
                    "Nouadhibou",
                    "Kiffa",
                    "Dar Naim"
                ]
            }
        ]
    },
    {
        code: "MU",
        name: "Mauritius",
        flag: "🇲🇺",
        dialCode: "+230",
        currency: "MUR",
        timezones: [
            {
                name: "Indian/Mauritius",
                mainCities: [
                    "Port Louis",
                    "Vacoas",
                    "Beau Bassin-Rose Hill",
                    "Curepipe"
                ]
            }
        ]
    },
    {
        code: "YT",
        name: "Mayotte",
        flag: "🇾🇹",
        dialCode: "+262",
        currency: "EUR",
        timezones: [
            {
                name: "Indian/Mayotte",
                mainCities: [
                    "Mamoudzou",
                    "Koungou",
                    "Labattoir",
                    "Kaouéni"
                ]
            }
        ]
    },
    {
        code: "MX",
        name: "Mexico",
        flag: "🇲🇽",
        dialCode: "+52",
        currency: "MXN",
        timezones: [
            {
                name: "America/Tijuana",
                mainCities: [
                    "Tijuana",
                    "Mexicali",
                    "Ensenada",
                    "Rosarito"
                ]
            },
            {
                name: "America/Hermosillo",
                mainCities: [
                    "Hermosillo",
                    "Culiacán",
                    "Mazatlán",
                    "Tepic"
                ]
            },
            {
                name: "America/Ciudad_Juarez",
                mainCities: [
                    "Ciudad Juárez"
                ]
            },
            {
                name: "America/Mexico_City",
                mainCities: [
                    "Mexico City",
                    "Iztapalapa",
                    "Puebla",
                    "Ecatepec de Morelos"
                ]
            },
            {
                name: "America/Matamoros",
                mainCities: [
                    "Reynosa",
                    "Heroica Matamoros",
                    "Nuevo Laredo",
                    "Ciudad Acuña"
                ]
            },
            {
                name: "America/Cancun",
                mainCities: [
                    "Cancún",
                    "Chetumal",
                    "Playa del Carmen",
                    "Cozumel"
                ]
            }
        ]
    },
    {
        code: "FM",
        name: "Micronesia",
        flag: "🇫🇲",
        dialCode: "+691",
        currency: null,
        timezones: [
            {
                name: "Pacific/Chuuk",
                mainCities: [
                    "Chuuk"
                ]
            },
            {
                name: "Pacific/Kosrae",
                mainCities: [
                    "Kosrae",
                    "Palikir"
                ]
            }
        ]
    },
    {
        code: "MD",
        name: "Moldova",
        flag: "🇲🇩",
        dialCode: "+373",
        currency: "MDL",
        timezones: [
            {
                name: "Europe/Chisinau",
                mainCities: [
                    "Chisinau",
                    "Tiraspol",
                    "Bălţi",
                    "Bender"
                ]
            }
        ]
    },
    {
        code: "MC",
        name: "Monaco",
        flag: "🇲🇨",
        dialCode: "+377",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Monaco",
                mainCities: [
                    "Monaco"
                ]
            }
        ]
    },
    {
        code: "MN",
        name: "Mongolia",
        flag: "🇲🇳",
        dialCode: "+976",
        currency: "MNT",
        timezones: [
            {
                name: "Asia/Hovd",
                mainCities: [
                    "Ulaangom",
                    "Khovd",
                    "Ölgii",
                    "Altai"
                ]
            },
            {
                name: "Asia/Ulaanbaatar",
                mainCities: [
                    "Ulan Bator",
                    "Erdenet",
                    "Darhan",
                    "Choibalsan"
                ]
            }
        ]
    },
    {
        code: "ME",
        name: "Montenegro",
        flag: "🇲🇪",
        dialCode: "+382",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Podgorica",
                mainCities: [
                    "Podgorica",
                    "Nikšić",
                    "Herceg Novi",
                    "Pljevlja"
                ]
            }
        ]
    },
    {
        code: "MS",
        name: "Montserrat",
        flag: "🇲🇸",
        dialCode: "+1664",
        currency: "XCD",
        timezones: [
            {
                name: "America/Montserrat",
                mainCities: [
                    "Brades",
                    "Plymouth"
                ]
            }
        ]
    },
    {
        code: "MA",
        name: "Morocco",
        flag: "🇲🇦",
        dialCode: "+212",
        currency: "MAD",
        timezones: [
            {
                name: "Africa/Casablanca",
                mainCities: [
                    "Casablanca",
                    "Rabat",
                    "Fes",
                    "Tangier"
                ]
            }
        ]
    },
    {
        code: "MZ",
        name: "Mozambique",
        flag: "🇲🇿",
        dialCode: "+258",
        currency: "MZN",
        timezones: [
            {
                name: "Africa/Maputo",
                mainCities: [
                    "Maputo",
                    "Matola",
                    "Nampula",
                    "Beira"
                ]
            }
        ]
    },
    {
        code: "MM",
        name: "Myanmar",
        flag: "🇲🇲",
        dialCode: "+95",
        currency: "MMK",
        timezones: [
            {
                name: "Asia/Yangon",
                mainCities: [
                    "Yangon",
                    "Mandalay",
                    "Nay Pyi Taw",
                    "Hlaingthaya"
                ]
            }
        ]
    },
    {
        code: "NA",
        name: "Namibia",
        flag: "🇳🇦",
        dialCode: "+264",
        currency: "NAD",
        timezones: [
            {
                name: "Africa/Windhoek",
                mainCities: [
                    "Windhoek",
                    "Rundu",
                    "Walvis Bay",
                    "Swakopmund"
                ]
            }
        ]
    },
    {
        code: "NR",
        name: "Nauru",
        flag: "🇳🇷",
        dialCode: "+674",
        currency: "AUD",
        timezones: [
            {
                name: "Pacific/Nauru",
                mainCities: [
                    "Yaren"
                ]
            }
        ]
    },
    {
        code: "NP",
        name: "Nepal",
        flag: "🇳🇵",
        dialCode: "+977",
        currency: "NPR",
        timezones: [
            {
                name: "Asia/Kathmandu",
                mainCities: [
                    "Kathmandu",
                    "Pokhara",
                    "Bharatpur",
                    "Pātan"
                ]
            }
        ]
    },
    {
        code: "NL",
        name: "Netherlands",
        flag: "🇳🇱",
        dialCode: "+31",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Amsterdam",
                mainCities: [
                    "Rotterdam",
                    "Amsterdam",
                    "The Hague",
                    "Utrecht"
                ]
            }
        ]
    },
    {
        code: "NC",
        name: "New Caledonia",
        flag: "🇳🇨",
        dialCode: "+687",
        currency: "XPF",
        timezones: [
            {
                name: "Pacific/Noumea",
                mainCities: [
                    "Nouméa",
                    "Mont-Dore",
                    "Dumbéa"
                ]
            }
        ]
    },
    {
        code: "NZ",
        name: "New Zealand",
        flag: "🇳🇿",
        dialCode: "+64",
        currency: "NZD",
        timezones: [
            {
                name: "Pacific/Auckland",
                mainCities: [
                    "Auckland",
                    "Christchurch",
                    "Wellington",
                    "Manukau City"
                ]
            },
            {
                name: "Pacific/Chatham",
                mainCities: [
                    "Chatham"
                ]
            }
        ]
    },
    {
        code: "NI",
        name: "Nicaragua",
        flag: "🇳🇮",
        dialCode: "+505",
        currency: "NIO",
        timezones: [
            {
                name: "America/Managua",
                mainCities: [
                    "Managua",
                    "León",
                    "Masaya",
                    "Chinandega"
                ]
            }
        ]
    },
    {
        code: "NU",
        name: "Niue",
        flag: "🇳🇺",
        dialCode: "+683",
        currency: "NZD",
        timezones: [
            {
                name: "Pacific/Niue",
                mainCities: [
                    "Alofi"
                ]
            }
        ]
    },
    {
        code: "NF",
        name: "Norfolk Island",
        flag: "🇳🇫",
        dialCode: "+672",
        currency: "AUD",
        timezones: [
            {
                name: "Pacific/Norfolk",
                mainCities: [
                    "Kingston"
                ]
            }
        ]
    },
    {
        code: "KP",
        name: "North Korea",
        flag: "🇰🇵",
        dialCode: "+850",
        currency: "KPW",
        timezones: [
            {
                name: "Asia/Pyongyang",
                mainCities: [
                    "Pyongyang",
                    "Hamhŭng",
                    "Namp’o",
                    "Sunch’ŏn"
                ]
            }
        ]
    },
    {
        code: "MK",
        name: "North Macedonia",
        flag: "🇲🇰",
        dialCode: "+389",
        currency: "MKD",
        timezones: [
            {
                name: "Europe/Skopje",
                mainCities: [
                    "Skopje",
                    "Kumanovo",
                    "Prilep",
                    "Bitola"
                ]
            }
        ]
    },
    {
        code: "MP",
        name: "Northern Mariana Islands",
        flag: "🇲🇵",
        dialCode: "+1670",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Saipan",
                mainCities: [
                    "Saipan"
                ]
            }
        ]
    },
    {
        code: "NO",
        name: "Norway",
        flag: "🇳🇴",
        dialCode: "+47",
        currency: "NOK",
        timezones: [
            {
                name: "Europe/Oslo",
                mainCities: [
                    "Oslo",
                    "Bergen",
                    "Trondheim",
                    "Stavanger"
                ]
            }
        ]
    },
    {
        code: "OM",
        name: "Oman",
        flag: "🇴🇲",
        dialCode: "+968",
        currency: "OMR",
        timezones: [
            {
                name: "Asia/Muscat",
                mainCities: [
                    "Muscat",
                    "Seeb",
                    "Bawshar",
                    "‘Ibrī"
                ]
            }
        ]
    },
    {
        code: "PK",
        name: "Pakistan",
        flag: "🇵🇰",
        dialCode: "+92",
        currency: "PKR",
        timezones: [
            {
                name: "Asia/Karachi",
                mainCities: [
                    "Lahore",
                    "Karachi",
                    "Peshawar",
                    "Faisalabad"
                ]
            }
        ]
    },
    {
        code: "PW",
        name: "Palau",
        flag: "🇵🇼",
        dialCode: "+680",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Palau",
                mainCities: [
                    "Ngerulmud"
                ]
            }
        ]
    },
    {
        code: "PS",
        name: "Palestine",
        flag: "🇵🇸",
        dialCode: "+970",
        currency: "EGP",
        timezones: [
            {
                name: "Asia/Gaza",
                mainCities: [
                    "Gaza",
                    "Khān Yūnis",
                    "Jabālyā",
                    "Hebron"
                ]
            }
        ]
    },
    {
        code: "PA",
        name: "Panama",
        flag: "🇵🇦",
        dialCode: "+507",
        currency: "PAB",
        timezones: [
            {
                name: "America/Panama",
                mainCities: [
                    "Panama City",
                    "San Miguelito",
                    "Juan Díaz",
                    "David"
                ]
            }
        ]
    },
    {
        code: "PG",
        name: "Papua New Guinea",
        flag: "🇵🇬",
        dialCode: "+675",
        currency: "PGK",
        timezones: [
            {
                name: "Pacific/Port_Moresby",
                mainCities: [
                    "Port Moresby",
                    "Lae",
                    "Mount Hagen",
                    "Popondetta"
                ]
            },
            {
                name: "Pacific/Bougainville",
                mainCities: [
                    "Arawa"
                ]
            }
        ]
    },
    {
        code: "PY",
        name: "Paraguay",
        flag: "🇵🇾",
        dialCode: "+595",
        currency: "PYG",
        timezones: [
            {
                name: "America/Asuncion",
                mainCities: [
                    "Asunción",
                    "Ciudad del Este",
                    "San Lorenzo",
                    "Capiatá"
                ]
            }
        ]
    },
    {
        code: "PE",
        name: "Peru",
        flag: "🇵🇪",
        dialCode: "+51",
        currency: "PEN",
        timezones: [
            {
                name: "America/Lima",
                mainCities: [
                    "Lima",
                    "Callao",
                    "Arequipa",
                    "Trujillo"
                ]
            }
        ]
    },
    {
        code: "PH",
        name: "Philippines",
        flag: "🇵🇭",
        dialCode: "+63",
        currency: "PHP",
        timezones: [
            {
                name: "Asia/Manila",
                mainCities: [
                    "Quezon City",
                    "Davao",
                    "Caloocan",
                    "Manila"
                ]
            }
        ]
    },
    {
        code: "PN",
        name: "Pitcairn Islands",
        flag: "🇵🇳",
        dialCode: "+64",
        currency: "NZD",
        timezones: [
            {
                name: "Pacific/Pitcairn",
                mainCities: [
                    "Adamstown"
                ]
            }
        ]
    },
    {
        code: "PL",
        name: "Poland",
        flag: "🇵🇱",
        dialCode: "+48",
        currency: "PLN",
        timezones: [
            {
                name: "Europe/Warsaw",
                mainCities: [
                    "Warsaw",
                    "Kraków",
                    "Wrocław",
                    "Łódź"
                ]
            }
        ]
    },
    {
        code: "PT",
        name: "Portugal",
        flag: "🇵🇹",
        dialCode: "+351",
        currency: "EUR",
        timezones: [
            {
                name: "Atlantic/Azores",
                mainCities: [
                    "Ponta Delgada"
                ]
            },
            {
                name: "Europe/Lisbon",
                mainCities: [
                    "Lisbon",
                    "Porto",
                    "Braga",
                    "Amadora"
                ]
            }
        ]
    },
    {
        code: "PR",
        name: "Puerto Rico",
        flag: "🇵🇷",
        dialCode: "+1",
        currency: "USD",
        timezones: [
            {
                name: "America/Puerto_Rico",
                mainCities: [
                    "San Juan",
                    "Bayamón",
                    "Carolina",
                    "Ponce"
                ]
            }
        ]
    },
    {
        code: "QA",
        name: "Qatar",
        flag: "🇶🇦",
        dialCode: "+974",
        currency: "QAR",
        timezones: [
            {
                name: "Asia/Qatar",
                mainCities: [
                    "Doha",
                    "Ar Rayyān",
                    "Lusail",
                    "Az̧ Z̧a‘āyin"
                ]
            }
        ]
    },
    {
        code: "RE",
        name: "Réunion",
        flag: "🇷🇪",
        dialCode: "+262",
        currency: "EUR",
        timezones: [
            {
                name: "Indian/Reunion",
                mainCities: [
                    "Saint-Denis",
                    "Saint-Paul",
                    "Saint-Pierre",
                    "Le Tampon"
                ]
            }
        ]
    },
    {
        code: "RO",
        name: "Romania",
        flag: "🇷🇴",
        dialCode: "+40",
        currency: "RON",
        timezones: [
            {
                name: "Europe/Bucharest",
                mainCities: [
                    "Bucharest",
                    "Iaşi",
                    "Constanţa",
                    "Cluj-Napoca"
                ]
            }
        ]
    },
    {
        code: "RU",
        name: "Russia",
        flag: "🇷🇺",
        dialCode: "+7",
        currency: "RUB",
        timezones: [
            {
                name: "Europe/Kaliningrad",
                mainCities: [
                    "Kaliningrad",
                    "Chernyakhovsk",
                    "Sovetsk",
                    "Baltiysk"
                ]
            },
            {
                name: "Europe/Moscow",
                mainCities: [
                    "Moscow",
                    "Saint Petersburg",
                    "Nizhniy Novgorod",
                    "Kazan"
                ]
            },
            {
                name: "Europe/Samara",
                mainCities: [
                    "Samara",
                    "Saratov",
                    "Tolyatti",
                    "Izhevsk"
                ]
            },
            {
                name: "Asia/Yekaterinburg",
                mainCities: [
                    "Yekaterinburg",
                    "Chelyabinsk",
                    "Ufa",
                    "Perm"
                ]
            },
            {
                name: "Asia/Omsk",
                mainCities: [
                    "Omsk",
                    "Tara",
                    "Kalachinsk",
                    "Isil’kul’"
                ]
            },
            {
                name: "Asia/Novosibirsk",
                mainCities: [
                    "Novosibirsk",
                    "Krasnoyarsk",
                    "Barnaul",
                    "Tomsk"
                ]
            },
            {
                name: "Asia/Irkutsk",
                mainCities: [
                    "Irkutsk",
                    "Ulan-Ude",
                    "Bratsk",
                    "Angarsk"
                ]
            },
            {
                name: "Asia/Chita",
                mainCities: [
                    "Chita",
                    "Yakutsk",
                    "Blagoveshchensk",
                    "Belogorsk"
                ]
            },
            {
                name: "Asia/Vladivostok",
                mainCities: [
                    "Khabarovsk",
                    "Vladivostok",
                    "Komsomolsk-on-Amur",
                    "Ussuriysk"
                ]
            },
            {
                name: "Asia/Sakhalin",
                mainCities: [
                    "Yuzhno-Sakhalinsk",
                    "Magadan",
                    "Korsakov",
                    "Kholmsk"
                ]
            },
            {
                name: "Asia/Kamchatka",
                mainCities: [
                    "Petropavlovsk-Kamchatsky",
                    "Yelizovo",
                    "Vilyuchinsk",
                    "Anadyr"
                ]
            }
        ]
    },
    {
        code: "RW",
        name: "Rwanda",
        flag: "🇷🇼",
        dialCode: "+250",
        currency: "RWF",
        timezones: [
            {
                name: "Africa/Kigali",
                mainCities: [
                    "Kigali",
                    "Gisenyi",
                    "Musanze",
                    "Nyagatare"
                ]
            }
        ]
    },
    {
        code: "BL",
        name: "Saint Barthélemy",
        flag: "🇧🇱",
        dialCode: "+590",
        currency: "EUR",
        timezones: [
            {
                name: "America/St_Barthelemy",
                mainCities: [
                    "Gustavia"
                ]
            }
        ]
    },
    {
        code: "SH",
        name: "Saint Helena, Ascension and Tristan da Cunha",
        flag: "🇸🇭",
        dialCode: "+2",
        currency: "GBP",
        timezones: [
            {
                name: "Atlantic/St_Helena",
                mainCities: [
                    "Jamestown"
                ]
            }
        ]
    },
    {
        code: "KN",
        name: "Saint Kitts and Nevis",
        flag: "🇰🇳",
        dialCode: "+1869",
        currency: "XCD",
        timezones: [
            {
                name: "America/St_Kitts",
                mainCities: [
                    "Basseterre"
                ]
            }
        ]
    },
    {
        code: "LC",
        name: "Saint Lucia",
        flag: "🇱🇨",
        dialCode: "+1758",
        currency: "XCD",
        timezones: [
            {
                name: "America/St_Lucia",
                mainCities: [
                    "Gros Islet",
                    "Castries"
                ]
            }
        ]
    },
    {
        code: "MF",
        name: "Saint Martin",
        flag: "🇲🇫",
        dialCode: "+590",
        currency: "EUR",
        timezones: [
            {
                name: "America/Marigot",
                mainCities: [
                    "Marigot"
                ]
            }
        ]
    },
    {
        code: "PM",
        name: "Saint Pierre and Miquelon",
        flag: "🇵🇲",
        dialCode: "+508",
        currency: "EUR",
        timezones: [
            {
                name: "America/Miquelon",
                mainCities: [
                    "Saint-Pierre"
                ]
            }
        ]
    },
    {
        code: "VC",
        name: "Saint Vincent and the Grenadines",
        flag: "🇻🇨",
        dialCode: "+1784",
        currency: "XCD",
        timezones: [
            {
                name: "America/St_Vincent",
                mainCities: [
                    "Kingstown",
                    "Calliaqua"
                ]
            }
        ]
    },
    {
        code: "WS",
        name: "Samoa",
        flag: "🇼🇸",
        dialCode: "+685",
        currency: "WST",
        timezones: [
            {
                name: "Pacific/Apia",
                mainCities: [
                    "Apia"
                ]
            }
        ]
    },
    {
        code: "SM",
        name: "San Marino",
        flag: "🇸🇲",
        dialCode: "+378",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/San_Marino",
                mainCities: [
                    "San Marino"
                ]
            }
        ]
    },
    {
        code: "ST",
        name: "São Tomé and Príncipe",
        flag: "🇸🇹",
        dialCode: "+239",
        currency: "STN",
        timezones: [
            {
                name: "Africa/Sao_Tome",
                mainCities: [
                    "São Tomé"
                ]
            }
        ]
    },
    {
        code: "SA",
        name: "Saudi Arabia",
        flag: "🇸🇦",
        dialCode: "+966",
        currency: "SAR",
        timezones: [
            {
                name: "Asia/Riyadh",
                mainCities: [
                    "Jeddah",
                    "Riyadh",
                    "Makkah",
                    "Madinah"
                ]
            }
        ]
    },
    {
        code: "RS",
        name: "Serbia",
        flag: "🇷🇸",
        dialCode: "+381",
        currency: "RSD",
        timezones: [
            {
                name: "Europe/Belgrade",
                mainCities: [
                    "Belgrade",
                    "Niš",
                    "Novi Sad",
                    "Novi Beograd"
                ]
            }
        ]
    },
    {
        code: "SC",
        name: "Seychelles",
        flag: "🇸🇨",
        dialCode: "+248",
        currency: "SCR",
        timezones: [
            {
                name: "Indian/Mahe",
                mainCities: [
                    "Victoria"
                ]
            }
        ]
    },
    {
        code: "SG",
        name: "Singapore",
        flag: "🇸🇬",
        dialCode: "+65",
        currency: "SGD",
        timezones: [
            {
                name: "Asia/Singapore",
                mainCities: [
                    "Singapore",
                    "Ulu Bedok",
                    "Bedok New Town",
                    "Sengkang New Town"
                ]
            }
        ]
    },
    {
        code: "SX",
        name: "Sint Maarten",
        flag: "🇸🇽",
        dialCode: "+1721",
        currency: "ANG",
        timezones: [
            {
                name: "America/Lower_Princes",
                mainCities: [
                    "Philipsburg"
                ]
            }
        ]
    },
    {
        code: "SK",
        name: "Slovakia",
        flag: "🇸🇰",
        dialCode: "+421",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Bratislava",
                mainCities: [
                    "Bratislava",
                    "Košice",
                    "Petržalka",
                    "Nitra"
                ]
            }
        ]
    },
    {
        code: "SI",
        name: "Slovenia",
        flag: "🇸🇮",
        dialCode: "+386",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Ljubljana",
                mainCities: [
                    "Ljubljana",
                    "Maribor",
                    "Celje",
                    "Kranj"
                ]
            }
        ]
    },
    {
        code: "SB",
        name: "Solomon Islands",
        flag: "🇸🇧",
        dialCode: "+677",
        currency: "SBD",
        timezones: [
            {
                name: "Pacific/Guadalcanal",
                mainCities: [
                    "Honiara",
                    "Tandai",
                    "Malango"
                ]
            }
        ]
    },
    {
        code: "SO",
        name: "Somalia",
        flag: "🇸🇴",
        dialCode: "+252",
        currency: "SOS",
        timezones: [
            {
                name: "Africa/Mogadishu",
                mainCities: [
                    "Mogadishu",
                    "Borama",
                    "Hargeysa",
                    "Berbera"
                ]
            }
        ]
    },
    {
        code: "ZA",
        name: "South Africa",
        flag: "🇿🇦",
        dialCode: "+27",
        currency: "ZAR",
        timezones: [
            {
                name: "Africa/Johannesburg",
                mainCities: [
                    "Johannesburg",
                    "Cape Town",
                    "Durban",
                    "Pretoria"
                ]
            }
        ]
    },
    {
        code: "GS",
        name: "South Georgia",
        flag: "🇬🇸",
        dialCode: "+500",
        currency: "SHP",
        timezones: [
            {
                name: "Atlantic/South_Georgia",
                mainCities: [
                    "Grytviken"
                ]
            }
        ]
    },
    {
        code: "KR",
        name: "South Korea",
        flag: "🇰🇷",
        dialCode: "+82",
        currency: "KRW",
        timezones: [
            {
                name: "Asia/Seoul",
                mainCities: [
                    "Seoul",
                    "Busan",
                    "Incheon",
                    "Daegu"
                ]
            }
        ]
    },
    {
        code: "SS",
        name: "South Sudan",
        flag: "🇸🇸",
        dialCode: "+211",
        currency: "SSP",
        timezones: [
            {
                name: "Africa/Juba",
                mainCities: [
                    "Juba",
                    "Winejok",
                    "Yei",
                    "Malakal"
                ]
            }
        ]
    },
    {
        code: "ES",
        name: "Spain",
        flag: "🇪🇸",
        dialCode: "+34",
        currency: "EUR",
        timezones: [
            {
                name: "Atlantic/Canary",
                mainCities: [
                    "Las Palmas de Gran Canaria",
                    "Santa Cruz de Tenerife",
                    "La Laguna",
                    "Telde"
                ]
            },
            {
                name: "Europe/Madrid",
                mainCities: [
                    "Madrid",
                    "Barcelona",
                    "Valencia",
                    "Zaragoza"
                ]
            }
        ]
    },
    {
        code: "LK",
        name: "Sri Lanka",
        flag: "🇱🇰",
        dialCode: "+94",
        currency: "LKR",
        timezones: [
            {
                name: "Asia/Colombo",
                mainCities: [
                    "Colombo",
                    "Dehiwala-Mount Lavinia",
                    "Maharagama",
                    "Jaffna"
                ]
            }
        ]
    },
    {
        code: "SD",
        name: "Sudan",
        flag: "🇸🇩",
        dialCode: "+249",
        currency: "SDG",
        timezones: [
            {
                name: "Africa/Khartoum",
                mainCities: [
                    "Khartoum",
                    "Omdurman",
                    "Khartoum North",
                    "Nyala"
                ]
            }
        ]
    },
    {
        code: "SR",
        name: "Suriname",
        flag: "🇸🇷",
        dialCode: "+597",
        currency: "SRD",
        timezones: [
            {
                name: "America/Paramaribo",
                mainCities: [
                    "Paramaribo",
                    "Lelydorp"
                ]
            }
        ]
    },
    {
        code: "SJ",
        name: "Svalbard and Jan Mayen",
        flag: "🇸🇯",
        dialCode: "+4779",
        currency: "NOK",
        timezones: [
            {
                name: "Arctic/Longyearbyen",
                mainCities: [
                    "Longyearbyen"
                ]
            }
        ]
    },
    {
        code: "SE",
        name: "Sweden",
        flag: "🇸🇪",
        dialCode: "+46",
        currency: "SEK",
        timezones: [
            {
                name: "Europe/Stockholm",
                mainCities: [
                    "Stockholm",
                    "Gothenburg",
                    "Malmö",
                    "Uppsala"
                ]
            }
        ]
    },
    {
        code: "CH",
        name: "Switzerland",
        flag: "🇨🇭",
        dialCode: "+41",
        currency: "CHF",
        timezones: [
            {
                name: "Europe/Zurich",
                mainCities: [
                    "Zürich",
                    "Geneva",
                    "Basel",
                    "Lausanne"
                ]
            }
        ]
    },
    {
        code: "SY",
        name: "Syria",
        flag: "🇸🇾",
        dialCode: "+963",
        currency: "SYP",
        timezones: [
            {
                name: "Asia/Damascus",
                mainCities: [
                    "Aleppo",
                    "Damascus",
                    "Homs",
                    "Latakia"
                ]
            }
        ]
    },
    {
        code: "TW",
        name: "Taiwan",
        flag: "🇹🇼",
        dialCode: "+886",
        currency: "TWD",
        timezones: [
            {
                name: "Asia/Taipei",
                mainCities: [
                    "Taipei",
                    "New Taipei City",
                    "Taichung",
                    "Kaohsiung"
                ]
            }
        ]
    },
    {
        code: "TJ",
        name: "Tajikistan",
        flag: "🇹🇯",
        dialCode: "+992",
        currency: "TJS",
        timezones: [
            {
                name: "Asia/Dushanbe",
                mainCities: [
                    "Dushanbe",
                    "Isfara",
                    "Istaravshan",
                    "Kŭlob"
                ]
            }
        ]
    },
    {
        code: "TZ",
        name: "Tanzania",
        flag: "🇹🇿",
        dialCode: "+255",
        currency: "TZS",
        timezones: [
            {
                name: "Africa/Dar_es_Salaam",
                mainCities: [
                    "Dar es Salaam",
                    "Mwanza",
                    "Dodoma",
                    "Zanzibar"
                ]
            }
        ]
    },
    {
        code: "TH",
        name: "Thailand",
        flag: "🇹🇭",
        dialCode: "+66",
        currency: "THB",
        timezones: [
            {
                name: "Asia/Bangkok",
                mainCities: [
                    "Bangkok",
                    "Samut Prakan",
                    "Mueang Nonthaburi",
                    "Chon Buri"
                ]
            }
        ]
    },
    {
        code: "TL",
        name: "Timor-Leste",
        flag: "🇹🇱",
        dialCode: "+670",
        currency: "USD",
        timezones: [
            {
                name: "Asia/Dili",
                mainCities: [
                    "Dili",
                    "Maliana",
                    "Suai",
                    "Likisá"
                ]
            }
        ]
    },
    {
        code: "TK",
        name: "Tokelau",
        flag: "🇹🇰",
        dialCode: "+690",
        currency: "NZD",
        timezones: [
            {
                name: "Pacific/Fakaofo",
                mainCities: [
                    "Fakaofo"
                ]
            }
        ]
    },
    {
        code: "TO",
        name: "Tonga",
        flag: "🇹🇴",
        dialCode: "+676",
        currency: "TOP",
        timezones: [
            {
                name: "Pacific/Tongatapu",
                mainCities: [
                    "Nuku‘alofa"
                ]
            }
        ]
    },
    {
        code: "TT",
        name: "Trinidad and Tobago",
        flag: "🇹🇹",
        dialCode: "+1868",
        currency: "TTD",
        timezones: [
            {
                name: "America/Port_of_Spain",
                mainCities: [
                    "Chaguanas",
                    "Mon Repos",
                    "San Fernando",
                    "Port of Spain"
                ]
            }
        ]
    },
    {
        code: "TN",
        name: "Tunisia",
        flag: "🇹🇳",
        dialCode: "+216",
        currency: "TND",
        timezones: [
            {
                name: "Africa/Tunis",
                mainCities: [
                    "Tunis",
                    "Sfax",
                    "Sousse",
                    "Sukrah"
                ]
            }
        ]
    },
    {
        code: "TR",
        name: "Türkiye",
        flag: "🇹🇷",
        dialCode: "+90",
        currency: "TRY",
        timezones: [
            {
                name: "Europe/Istanbul",
                mainCities: [
                    "Istanbul",
                    "Ankara",
                    "Bursa",
                    "İzmir"
                ]
            }
        ]
    },
    {
        code: "TM",
        name: "Turkmenistan",
        flag: "🇹🇲",
        dialCode: "+993",
        currency: "TMT",
        timezones: [
            {
                name: "Asia/Ashgabat",
                mainCities: [
                    "Ashgabat",
                    "Türkmenabat",
                    "Daşoguz",
                    "Mary"
                ]
            }
        ]
    },
    {
        code: "TC",
        name: "Turks and Caicos Islands",
        flag: "🇹🇨",
        dialCode: "+1649",
        currency: "USD",
        timezones: [
            {
                name: "America/Grand_Turk",
                mainCities: [
                    "Providenciales",
                    "Cockburn Town"
                ]
            }
        ]
    },
    {
        code: "TV",
        name: "Tuvalu",
        flag: "🇹🇻",
        dialCode: "+688",
        currency: "AUD",
        timezones: [
            {
                name: "Pacific/Funafuti",
                mainCities: [
                    "Funafuti"
                ]
            }
        ]
    },
    {
        code: "UG",
        name: "Uganda",
        flag: "🇺🇬",
        dialCode: "+256",
        currency: "UGX",
        timezones: [
            {
                name: "Africa/Kampala",
                mainCities: [
                    "Kampala",
                    "Nansana",
                    "Kira",
                    "Bunamwaya"
                ]
            }
        ]
    },
    {
        code: "UA",
        name: "Ukraine",
        flag: "🇺🇦",
        dialCode: "+380",
        currency: "UAH",
        timezones: [
            {
                name: "Europe/Kyiv",
                mainCities: [
                    "Kyiv",
                    "Kharkiv",
                    "Lviv",
                    "Dnipro"
                ]
            },
            {
                name: "Europe/Simferopol",
                mainCities: [
                    "Sevastopol",
                    "Simferopol",
                    "Kerch",
                    "Yevpatoriya"
                ]
            }
        ]
    },
    {
        code: "AE",
        name: "United Arab Emirates",
        flag: "🇦🇪",
        dialCode: "+971",
        currency: "AED",
        timezones: [
            {
                name: "Asia/Dubai",
                mainCities: [
                    "Dubai",
                    "Abu Dhabi",
                    "Sharjah",
                    "Al Ain City"
                ]
            }
        ]
    },
    {
        code: "UM",
        name: "United States Minor Outlying Islands",
        flag: "🇺🇲",
        dialCode: "+268",
        currency: "USD",
        timezones: [
            {
                name: "Pacific/Midway",
                mainCities: [
                    "Midway"
                ]
            },
            {
                name: "Pacific/Wake",
                mainCities: [
                    "Wake"
                ]
            }
        ]
    },
    {
        code: "VI",
        name: "United States Virgin Islands",
        flag: "🇻🇮",
        dialCode: "+1340",
        currency: "USD",
        timezones: [
            {
                name: "America/St_Thomas",
                mainCities: [
                    "Saint Croix",
                    "Charlotte Amalie"
                ]
            }
        ]
    },
    {
        code: "UY",
        name: "Uruguay",
        flag: "🇺🇾",
        dialCode: "+598",
        currency: "UYU",
        timezones: [
            {
                name: "America/Montevideo",
                mainCities: [
                    "Montevideo",
                    "Salto",
                    "Maldonado",
                    "Rivera"
                ]
            }
        ]
    },
    {
        code: "UZ",
        name: "Uzbekistan",
        flag: "🇺🇿",
        dialCode: "+998",
        currency: "UZS",
        timezones: [
            {
                name: "Asia/Tashkent",
                mainCities: [
                    "Tashkent",
                    "Andijon",
                    "Namangan",
                    "Samarkand"
                ]
            }
        ]
    },
    {
        code: "VU",
        name: "Vanuatu",
        flag: "🇻🇺",
        dialCode: "+678",
        currency: "VUV",
        timezones: [
            {
                name: "Pacific/Efate",
                mainCities: [
                    "Port-Vila",
                    "Luganville"
                ]
            }
        ]
    },
    {
        code: "VA",
        name: "Vatican City",
        flag: "🇻🇦",
        dialCode: "+3",
        currency: "EUR",
        timezones: [
            {
                name: "Europe/Vatican",
                mainCities: [
                    "Vatican City"
                ]
            }
        ]
    },
    {
        code: "VE",
        name: "Venezuela",
        flag: "🇻🇪",
        dialCode: "+58",
        currency: "VES",
        timezones: [
            {
                name: "America/Caracas",
                mainCities: [
                    "Caracas",
                    "Maracaibo",
                    "Valencia",
                    "Barquisimeto"
                ]
            }
        ]
    },
    {
        code: "VN",
        name: "Vietnam",
        flag: "🇻🇳",
        dialCode: "+84",
        currency: "VND",
        timezones: [
            {
                name: "Asia/Ho_Chi_Minh",
                mainCities: [
                    "Ho Chi Minh City",
                    "Hanoi",
                    "Haiphong",
                    "Cần Thơ"
                ]
            }
        ]
    },
    {
        code: "WF",
        name: "Wallis and Futuna",
        flag: "🇼🇫",
        dialCode: "+681",
        currency: "XPF",
        timezones: [
            {
                name: "Pacific/Wallis",
                mainCities: [
                    "Mata-Utu"
                ]
            }
        ]
    },
    {
        code: "EH",
        name: "Western Sahara",
        flag: "🇪🇭",
        dialCode: "+2",
        currency: "DZD",
        timezones: [
            {
                name: "Africa/El_Aaiun",
                mainCities: [
                    "Laayoune",
                    "Dakhla",
                    "Boujdour",
                    "El Marsa"
                ]
            }
        ]
    },
    {
        code: "YE",
        name: "Yemen",
        flag: "🇾🇪",
        dialCode: "+967",
        currency: "YER",
        timezones: [
            {
                name: "Asia/Aden",
                mainCities: [
                    "Sanaa",
                    "Aden",
                    "Taiz",
                    "Ibb"
                ]
            }
        ]
    },
    {
        code: "ZM",
        name: "Zambia",
        flag: "🇿🇲",
        dialCode: "+260",
        currency: "ZMW",
        timezones: [
            {
                name: "Africa/Lusaka",
                mainCities: [
                    "Lusaka",
                    "Kitwe",
                    "Ndola",
                    "Chipata"
                ]
            }
        ]
    },
    {
        code: "ZW",
        name: "Zimbabwe",
        flag: "🇿🇼",
        dialCode: "+263",
        currency: "BWP",
        timezones: [
            {
                name: "Africa/Harare",
                mainCities: [
                    "Harare",
                    "Bulawayo",
                    "Chitungwiza",
                    "Mutare"
                ]
            }
        ]
    }
];

export function findCountry(code: string): Country | undefined {
    return COUNTRIES.find((country) => country.code === code);
}

/**
 * Tous les codes devise (ISO 4217) réellement utilisés par un pays de ce référentiel, triés et
 * dédupliqués — jamais une liste de devises saisie à la main.
 */
export const ALL_CURRENCY_CODES: string[] = Array.from(
    new Set(
        COUNTRIES.map((country) => country.currency).filter(
            (currency): currency is string => currency !== null,
        ),
    ),
).sort();
