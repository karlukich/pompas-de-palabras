// Banco de categorías de Pompas de Palabras. Una línea por categoría:
//   id|Nombre|dificultad (1-3)|familia|palabra, palabra, …
// Marcas tras una palabra (pueden ir varias):
//   ~id  la palabra TAMBIÉN encaja en la categoría id → el generador no la pone si esa categoría está en el nivel
//   ^id  la palabra solo PARECE de la categoría id (pista falsa): los niveles difíciles la buscan a propósito
// Dos categorías de la misma familia nunca salen juntas; una palabra repetida en dos categorías cuenta como ~ en ambas.
// Las líneas que empiezan por # son comentarios.
const PALABRAS = String.raw`
# ---- comida y bebida
frutas|Frutas|1|com|Manzana, Pera, Plátano, Fresa, Sandía~redondas, Melón~redondas, Uva~redondas, Kiwi, Ciruela~redondas, Albaricoque
tropicales|Frutas tropicales|1|com|Mango, Piña, Papaya, Coco, Maracuyá, Guayaba, Lichi, Chirimoya, Aguacate, Carambola
verduras|Verduras y hortalizas|1|com|Lechuga, Zanahoria, Calabacín, Berenjena, Pepino, Cebolla, Puerro, Coliflor, Espinaca, Acelga
quesos|Quesos|2|com|Manchego, Cabrales, Idiazábal, Roquefort, Mozzarella, Parmesano, Gouda, Brie, Camembert, Torta del Casar
embutidos|Embutidos|1|com|Chorizo, Salchichón, Fuet, Morcilla, Sobrasada, Lomo embuchado^libro, Butifarra, Mortadela
postres|Postres caseros|1|com|Flan, Natillas, Arroz con leche, Tarta de queso, Torrijas, Crema catalana, Tiramisú, Leche frita, Bizcocho
especias|Especias|2|com|Pimienta, Comino, Canela, Nuez moscada, Clavo^herramientas, Azafrán, Pimentón, Cúrcuma, Jengibre~pican
tapas|Tapas de bar|1|com|Patatas bravas^ojos, Croquetas, Calamares, Boquerones~marinos, Pulpo a la gallega^marinos, Ensaladilla rusa, Pimientos de Padrón, Gambas al ajillo^marinos, Tortilla de patatas^ojos
bebidas|Bebidas sin alcohol|1|com|Horchata, Gaseosa, Limonada, Granizado^tiempo~frio, Batido, Zumo de naranja^media, Chocolate caliente, Agua con gas, Mosto, Café con leche
vinos|Vinos y bodegas|2|com|Rioja~comunidades, Ribera del Duero^rios, Albariño, Jerez~ciudades, Cava, Priorat, Rueda, Txakoli, Manzanilla
pasta|Tipos de pasta|2|com|Espaguetis, Macarrones, Lasaña, Tallarines, Raviolis, Canelones, Fideos, Ñoquis, Tortellini
panes|Panes y bollería|1|com|Baguette, Chapata, Cruasán, Magdalena, Ensaimada, Napolitana, Picos, Pan de molde, Rosquilla~redondas, Palmera^arboles
cuchara|Platos de cuchara|1|com|Cocido, Fabada, Lentejas, Potaje, Caldo gallego^idiomas, Sopa de ajo^dientes, Marmitako, Puchero, Olla podrida^cocina
secos|Frutos secos|1|com|Almendra, Nuez, Avellana, Pistacho, Anacardo, Cacahuete, Castaña, Piñón
infusiones|Infusiones|2|com|Manzanilla, Poleo menta~aromaticas, Tila, Té verde^colores, Rooibos, Hierbaluisa, Valeriana, Té rojo^colores
latam|Comida latinoamericana|2|com|Arepa, Empanada~argentina, Ceviche, Tacos~mexico, Guacamole, Ajiaco, Chipá~argentina, Pupusa, Tamales~mexico, Mole poblano~mexico
navidulce|Dulces de Navidad|1|cul|Turrón, Polvorón, Mazapán, Mantecado, Roscón de Reyes^ajedrez, Peladilla, Panettone, Barquillo
salsas|Salsas|1|com|Mayonesa, Alioli, Kétchup, Mostaza~colores~pican, Bechamel, Romesco, Pesto, Vinagreta, Mojo picón~pican, Tártara
cocteles|Cócteles|2|com|Mojito, Margarita, Piña colada, Daiquiri, Caipiriña, Cosmopolitan, Pisco sour, Gin tonic, Bloody Mary
arroces|Platos de arroz|2|com|Paella, Risotto, Arroz negro^colores, Arroz a banda, Sushi, Arroz tres delicias, Arroz al horno^electro, Arroz con pollo, Arroz caldoso
pescados|Pescados del mercado|1|ani|Merluza, Bacalao, Sardina, Lubina, Dorada, Salmón~colores, Atún, Rape, Lenguado, Besugo
carnes|Cortes de carne|2|com|Solomillo, Chuletón, Entrecot, Costillas, Pechuga, Muslo~cuerpo, Secreto ibérico, Carrillera, Rabo de toro, Lomo
desayuno|Desayuno|1|com|Tostada, Churros, Cereales, Yogur, Mermelada, Porras, Galletas~redondas, Huevos fritos, Zumo, Café
# ---- casa y vida diaria
cocina|Utensilios de cocina|1|casa|Sartén, Cazo, Olla, Espumadera, Colador, Rallador, Cucharón, Abrelatas, Rodillo, Batidora
muebles|Muebles|1|casa|Sofá, Armario, Cómoda, Estantería, Mesilla, Aparador, Butaca, Taburete, Escritorio, Vitrina
bano|En el cuarto de baño|1|casa|Toalla, Bañera, Grifo, Espejo, Jabón, Esponja, Cepillo de dientes, Albornoz, Lavabo, Mampara
limpieza|Útiles de limpieza|1|casa|Escoba, Fregona, Recogedor, Bayeta, Lejía, Plumero, Estropajo, Cubo, Detergente, Aspiradora
electro|Electrodomésticos|1|casa|Lavadora, Nevera~frio, Microondas, Lavavajillas, Horno, Tostadora, Secadora, Plancha, Cafetera, Exprimidor
herramientas|Herramientas|1|casa|Martillo, Destornillador, Alicates, Llave inglesa^hotel, Serrucho, Taladro, Tenazas, Cincel, Lija, Formón
jardin|Cosas del jardín|1|casa|Manguera, Regadera, Rastrillo, Tijeras de podar^costura^botiquin, Carretilla, Maceta, Césped, Tumbona, Columpio, Abono
costura|Costura|1|casa|Aguja, Hilo, Dedal, Botón, Tijeras, Alfiler, Cremallera, Cinta métrica^gimnasia, Hilván, Ganchillo
dormitorio|En el dormitorio|1|casa|Almohada, Sábana, Edredón, Colchón, Mesita de noche^media, Despertador~agujas, Pijama~prendas, Manta, Cabecero, Funda nórdica
papeleria|Papelería|1|casa|Grapadora, Clip, Celo, Bolígrafo, Carpeta, Pegamento, Goma de borrar, Sacapuntas, Archivador, Chincheta
vajilla|En la mesa|1|casa|Plato, Vaso, Taza, Tenedor, Cuchara, Cuchillo, Servilleta, Mantel, Jarra, Copa
juguetes|Juguetes|1|casa|Muñeca, Cometa, Yoyó~redondas, Pelota, Puzle, Osito de peluche, Tren eléctrico^vehiculos~trenes~ruedas, Diábolo, Plastilina, Balón~redondas
bolso|Lo que llevas en el bolso|1|casa|Cartera, Llaves, Pintalabios, Móvil, Pañuelos, Monedero, Agenda, Gafas, Peine, Cargador
# ---- ropa y complementos
prendas|Prendas de vestir|1|ropa|Camisa, Pantalón, Falda, Jersey, Chaqueta, Blusa, Vestido, Abrigo~frio, Camiseta, Chaleco
calzado|Calzado|1|ropa|Bota, Sandalia, Zapatilla, Mocasín, Alpargata, Chancla, Zapato de tacón, Manoletina, Zueco, Botín
sombreros|Sombreros|1|ropa|Boina, Gorra, Sombrero de copa^vajilla, Pamela, Chistera, Bombín, Panamá, Sombrero cordobés, Canotier, Txapela
complementos|Complementos|1|ropa|Bufanda, Guantes~frio, Cinturón, Corbata, Pañuelo, Paraguas, Bolso, Gafas de sol~bolso^notas^espacio, Abanico, Pendientes
joyas|Joyas|1|ropa|Anillo, Collar, Pulsera, Pendientes, Broche, Gargantilla, Tobillera, Alianza, Colgante, Gemelos
tejidos|Tejidos y telas|2|ropa|Algodón, Seda, Lana, Lino, Terciopelo, Pana, Raso, Gasa, Tul, Franela
peinados|Peinados|2|ropa|Moño, Coleta, Trenza, Flequillo, Melena, Tupé, Rastas, Cresta, Permanente, Raya al lado
estampados|Estampados|2|ropa|Lunares, Rayas, Cuadros^cuadros, Pata de gallo^granja, Cachemir, Príncipe de Gales^azul, Vichy, Tartán, Espiga
# ---- animales
granja|Animales de granja|1|ani|Vaca, Cerdo, Oveja, Gallina, Cabra, Caballo, Burro, Pato, Conejo, Gallo~pescados~pez
marinos|Animales marinos|1|ani|Ballena, Delfín, Pulpo, Medusa, Tiburón, Foca, Orca, Estrella de mar^espacio, Caballito de mar, Calamar
selva|Animales de la selva|1|ani|Mono, Tucán, Jaguar~coches, Loro~pez, Perezoso, Tapir, Anaconda, Gorila, Guacamayo, Chimpancé
sabana|Animales de la sabana|1|ani|León~ciudades, Jirafa, Cebra, Elefante, Hipopótamo, Rinoceronte, Ñu, Guepardo, Hiena, Antílope
aves|Aves|1|ani|Águila, Gorrión, Golondrina, Cigüeña, Búho, Halcón, Cuervo, Petirrojo, Gaviota, Urraca
insectos|Insectos|1|ani|Mariposa, Hormiga~pican, Abeja~pican, Mosca, Mosquito, Mariquita, Saltamontes, Grillo, Libélula, Escarabajo
mascotas|Mascotas|1|ani|Perro, Gato, Hámster, Periquito, Canario, Tortuga, Pez de colores~pez^colores, Cobaya, Hurón
crias|Crías de animales|2|ani|Cachorro, Ternero, Potro, Cordero, Lechón, Pollito, Gazapo, Cabrito, Osezno, Lobezno
iberica|Fauna ibérica|2|ani|Lince ibérico, Oso pardo, Lobo ibérico, Urogallo, Cabra montés, Quebrantahuesos, Buitre leonado, Ciervo, Jabalí, Rebeco
reptiles|Reptiles y anfibios|1|ani|Serpiente~pican, Lagarto, Cocodrilo, Iguana, Camaleón, Rana, Sapo~pez, Salamandra, Lagartija, Víbora~pican
dinosaurios|Dinosaurios|3|ani|Tiranosaurio, Velociraptor, Triceratops, Diplodocus, Estegosaurio, Braquiosaurio, Pterodáctilo, Iguanodonte
grupos2|Grupos de animales|3|ani|Rebaño, Manada, Bandada, Enjambre, Piara, Jauría, Cardumen, Recua, Camada
sonidos|Sonidos de animales|2|ani|Maullido, Ladrido, Rebuzno, Relincho, Mugido, Balido, Graznido, Rugido, Aullido, Cacareo
# ---- naturaleza
flores|Flores|1|nat|Rosa~colores~nombres~rosa, Margarita~nombres, Tulipán, Clavel, Girasol, Amapola, Lirio, Orquídea, Jazmín, Violeta~colores~nombres
arboles|Árboles|1|nat|Pino, Roble, Encina, Olivo, Castaño~colores, Abeto, Chopo, Haya, Sauce, Almendro
tiempo|El tiempo que hace|1|nat|Lluvia, Nieve, Granizo, Niebla, Tormenta, Viento, Relámpago, Rocío~nombres, Arcoíris, Escarcha
frio|Frío|1|nat|Hielo, Nieve, Escarcha, Iglú, Témpano, Glaciar, Ventisca, Bufanda, Pingüino~aves, Polo Norte
paisaje|Paisajes|1|nat|Montaña, Valle, Playa, Desierto, Bosque, Cascada, Acantilado, Pradera, Volcán, Llanura
setas|Setas y hongos|3|nat|Níscalo, Boletus, Champiñón~verduras, Rebozuelo, Seta de cardo, Amanita, Colmenilla, Trufa~postres
aromaticas|Plantas aromáticas|2|com|Romero, Tomillo, Lavanda~flores~colores, Albahaca, Orégano, Perejil, Menta, Hierbabuena, Salvia, Laurel
piedras|Piedras preciosas|2|nat|Diamante, Rubí, Esmeralda~nombres, Zafiro, Amatista, Topacio, Ópalo, Turquesa~colores, Ámbar~colores, Jade
estaciones|Estaciones y meses|1|nat|Primavera, Verano, Otoño, Invierno, Enero, Abril, Agosto, Octubre, Diciembre
# ---- geografía
europa|Países de Europa|1|geo|Francia, Italia, Alemania, Portugal, Grecia, Suecia, Noruega, Polonia, Irlanda, Austria
america|Países de América|1|geo|México~mexico, Argentina~argentina, Colombia, Perú, Chile, Cuba, Venezuela, Uruguay, Panamá, Bolivia
capitales|Capitales del mundo|1|geo|París, Roma, Londres, Berlín, Lisboa, Atenas, Viena, Lima~frutas, Bogotá, Buenos Aires~argentina
ciudades|Ciudades de España|1|geo|Sevilla, Valencia, Bilbao, Zaragoza, Málaga, Granada~frutas, Salamanca, Toledo, León, Burgos~quesos
comunidades|Comunidades autónomas|2|geo|Andalucía, Cataluña, Galicia, Asturias, Aragón, Extremadura, Navarra, La Rioja~vinos, Cantabria, Murcia~ciudades
islas|Islas|2|geo|Mallorca, Tenerife, Ibiza, Menorca, Lanzarote, Sicilia, Cerdeña, Creta, Madeira~vinos, Formentera
montanas|Montañas y cordilleras|2|geo|Pirineos, Everest, Mont Blanc, Aconcagua, Teide, Mulhacén, Picos de Europa^panes, Andes, Alpes, Kilimanjaro
monumentos|Monumentos del mundo|1|geo|Torre Eiffel^ajedrez, Coliseo, Alhambra, Machu Picchu, Taj Mahal, Big Ben, Acrópolis, Sagrada Familia, Estatua de la Libertad, Gran Muralla
rios|Ríos de España|2|geo|Ebro, Tajo, Duero, Guadalquivir, Miño, Guadiana, Júcar, Segura, Turia, Sil
rios2|Ríos del mundo|2|geo|Amazonas, Nilo~egipto, Danubio, Misisipi, Sena, Támesis, Rin, Orinoco, Paraná, Volga
idiomas|Idiomas|1|geo|Inglés, Francés, Alemán, Italiano, Portugués, Chino, Árabe, Catalán, Euskera, Gallego
mares|Océanos y mares|1|geo|Atlántico, Pacífico, Índico, Mediterráneo, Cantábrico, Caribe, Mar Muerto, Mar del Norte, Ártico~frio, Báltico
ciudadesam|Ciudades de América|2|geo|Cartagena de Indias^ciudades, Cuzco, Valparaíso, Guadalajara~ciudades~mexico, Medellín, Cancún~mexico, Acapulco~mexico, Río de Janeiro, Nueva York, San Francisco
# ---- historia
reyes|Reyes de España|2|his|Felipe II, Carlos III, Isabel la Católica, Fernando el Católico, Alfonso X el Sabio, Juan Carlos I^latinos, Felipe VI, Carlos V, Isabel II, Alfonso XIII
civilizaciones|Civilizaciones antiguas|1|his|Egipcios, Romanos, Griegos, Mayas, Aztecas, Incas, Fenicios, Íberos, Celtas, Vikingos
inventos|Grandes inventos|1|his|Imprenta, Rueda, Teléfono, Bombilla, Brújula, Telescopio, Penicilina~botiquin, Vacuna, Radio, Pólvora
exploradores|Exploradores y navegantes|2|his|Cristóbal Colón, Magallanes, Elcano, Marco Polo^dibujos, Hernán Cortés, Pizarro, Vasco da Gama, Amundsen, Núñez de Balboa, Orellana
epocas|Épocas de la historia|2|his|Prehistoria, Edad Media^deoro^media, Renacimiento, Barroco, Ilustración, Romanticismo~estilos, Edad Moderna^deoro, Revolución Industrial, Reconquista, Siglo de Oro~deoro^elementos^rosa
armas|Armas antiguas|2|his|Espada, Lanza, Arco~iglesia, Ballesta, Catapulta, Escudo, Hacha~herramientas, Daga, Alabarda, Mosquete
mitologia|Dioses griegos y romanos|2|his|Zeus, Apolo, Atenea, Poseidón, Afrodita, Hermes, Júpiter, Venus, Marte, Neptuno
personajes|Personajes históricos|1|his|Cleopatra~egipto, Napoleón, Julio César, Juana de Arco, Gandhi, Lincoln, Churchill, Mandela, Simón Bolívar, Che Guevara~argentina
egipto|Antiguo Egipto|2|his|Pirámide, Faraón, Momia, Esfinge, Jeroglífico, Papiro, Sarcófago, Tutankamón, Ramsés, Obelisco
medieval|En el castillo medieval|1|his|Castillo, Caballero, Foso, Almena, Torre del homenaje^ajedrez, Puente levadizo^costumbres^ojos, Juglar, Trovador, Armadura, Doncella
batallas|Batallas famosas|3|his|Trafalgar, Lepanto, Waterloo, Las Navas de Tolosa, Covadonga, Bailén, Stalingrado, Normandía, Termópilas
invesp|Inventos españoles|3|his|Fregona, Chupa Chups, Futbolín~mesa, Autogiro~vehiculos, Submarino, Talgo, Laringoscopio~hospital, Teleférico~vehiculos
reinas|Reinas y emperatrices|2|his|Isabel I de Inglaterra, Victoria~nombres, María Antonieta^nombres, Juana la Loca, Catalina la Grande, Nefertiti~egipto, Sissi, María Estuardo^nombres
# ---- cine y televisión
disney|Películas de Disney|1|cine|Blancanieves, Cenicienta, La sirenita, El rey león^sabana^ciudades^ajedrez^pez, Aladdín, Mulán, Pinocho, Dumbo, Bambi, Frozen^frio
clasicos|Clásicos del cine|2|cine|Casablanca, Titanic~barcos, Lo que el viento se llevó^tiempo~novelas, El padrino, Psicosis, Tiburón, E.T., Grease, Ben-Hur, Vértigo
espanolas|Películas españolas|2|cine|Volver, Todo sobre mi madre, Mar adentro, Los otros, Ocho apellidos vascos, Campeones, Bienvenido Mister Marshall^saludos, El orfanato, La lengua de las mariposas^insectos^cuerpo^alas
directores|Directores de cine|2|cine|Almodóvar, Spielberg, Hitchcock, Buñuel, Amenábar, Kubrick, Scorsese, Chaplin, Fellini, Berlanga
actores|Estrellas de Hollywood|2|cine|Marilyn Monroe, Audrey Hepburn, Clark Gable, Meryl Streep, Tom Hanks, Julia Roberts, Penélope Cruz, Antonio Banderas, Brad Pitt, Grace Kelly
generos|Géneros de cine|1|cine|Comedia~literarios, Western, Terror, Musical^musgeneros, Drama~literarios, Ciencia ficción, Suspense, Animación, Documental, Cine negro^colores
personajescine|Personajes de película|2|cine|James Bond~personajeslib, Indiana Jones, Harry Potter~personajeslib, Darth Vader, Rocky, Forrest Gump, Mary Poppins~personajeslib, Terminator, Rambo, Shrek
series|Series de televisión|2|cine|Friends, Los Serrano, Cuéntame, Verano azul^colores^estaciones~azul, Aquí no hay quien viva, Juego de tronos~sagas, La casa de papel, Médico de familia^profesiones, Los Simpson, Farmacia de guardia^lugares
superheroes|Superhéroes|1|cine|Superman, Batman, Spiderman, Wonder Woman, Hulk, Capitán América^oficiosmar, Iron Man, Lobezno, Thor^mitologia, Flash
dibujos|Dibujos animados|1|cine|Heidi, Marco, Pocoyó, Bugs Bunny, Mickey Mouse, Pato Donald^granja, Tom y Jerry, Los Picapiedra, David el Gnomo, La abeja Maya^insectos^civilizaciones~alas
musicales|Musicales|2|cine|Sonrisas y lágrimas, West Side Story, Cantando bajo la lluvia^tiempo, Los miserables~novelas, El fantasma de la ópera^musgeneros, Mamma Mia, Chicago~ciudadesam, Cabaret, Grease
concursos|Concursos de televisión|2|cine|Un dos tres, Pasapalabra, Saber y ganar, El precio justo, La ruleta de la suerte, Operación Triunfo, Cifras y letras, Gran Hermano, MasterChef
monstruos|Monstruos de película|1|cine|Drácula, Frankenstein, Hombre lobo, Momia, Zombi, Vampiro, Godzilla, King Kong, Fantasma, Bruja
salacine|En la sala de cine|1|cine|Palomitas, Butaca, Taquilla, Entrada, Pantalla, Acomodador, Tráiler, Estreno, Cartelera, Subtítulos
# ---- libros
novelas|Novelas famosas|2|lib|Don Quijote, Cien años de soledad~nombres, La Regenta, Rayuela, Pedro Páramo, Niebla, La colmena^insectos, Fortunata y Jacinta, Nada, La sombra del viento^tiempo
escritores|Escritores en español|1|lib|Cervantes, Lorca, Neruda, Borges, García Márquez^apellidos, Galdós, Unamuno, Isabel Allende, Cortázar, Delibes
cuentos|Cuentos clásicos|1|lib|Caperucita Roja^colores, Blancanieves, Cenicienta, Pulgarcito, Hansel y Gretel, Los tres cerditos, La bella durmiente, El patito feo, Rapunzel~disney, Pinocho
personajeslib|Personajes de novela|2|lib|Sancho Panza, Dulcinea, Lazarillo, Celestina, Don Juan Tenorio^latinos, Sherlock Holmes~personajescine, Robinson Crusoe, Oliver Twist, Drácula~personajescine, Frankenstein~personajescine
poetas|Poetas|2|lib|Bécquer, Rosalía de Castro^cantantes, Juan Ramón Jiménez^latinos, Alberti, Gloria Fuertes, Gabriela Mistral, Rubén Darío, Espronceda, Miguel Hernández, Antonio Machado
literarios|Géneros literarios|2|lib|Novela, Poesía, Teatro, Ensayo, Fábula, Cuento, Leyenda, Biografía, Crónica, Epopeya
libro|Partes de un libro|2|lib|Portada, Índice^cuerpo, Capítulo, Prólogo, Epílogo, Lomo, Contraportada, Página, Solapa, Dedicatoria
tebeos|Cómics y tebeos|2|cine|Astérix~dibujos, Tintín~dibujos, Mafalda~argentina, Zipi y Zape, Superlópez~superheroes, Capitán Trueno^oficiosmar, El Jabato, Snoopy~dibujos, Garfield~dibujos, Mortadelo~dibujos
sagas|Sagas y libros juveniles|2|lib|Harry Potter, Los Cinco, El señor de los anillos^joyas^redondas, Las crónicas de Narnia, Los juegos del hambre, Crepúsculo, Manolito Gafotas, Momo, La historia interminable
teatro|Obras de teatro|2|lib|La casa de Bernarda Alba, Yerma, Bodas de sangre^deoro^azul, La vida es sueño, Fuenteovejuna, Luces de bohemia, Hamlet, Romeo y Julieta, El alcalde de Zalamea^cargos^arabe
# ---- música
instrumentos|Instrumentos musicales|1|mus|Guitarra, Piano, Violín, Flauta, Trompeta, Batería, Arpa, Saxofón, Acordeón, Clarinete
bailes|Bailes|1|mus|Tango, Salsa~salsas, Flamenco~aves, Vals, Sevillanas, Merengue~postres, Jota, Pasodoble, Chotis, Muñeira
cantantes|Cantantes españoles|2|mus|Raphael, Rocío Jurado^tiempo, Julio Iglesias, Isabel Pantoja, Camilo Sesto, Alejandro Sanz, Rosalía~nombres, Joaquín Sabina, Lola Flores^flores, Nino Bravo
latinos|Cantantes latinoamericanos|2|mus|Shakira, Juanes, Celia Cruz, Gloria Estefan, Carlos Gardel, Mercedes Sosa^coches^nombres, Luis Miguel, Juan Luis Guerra, Chayanne, Ricky Martin^apellidos
grupos|Grupos de música|2|mus|The Beatles, ABBA, Queen, Mecano, Rolling Stones, Hombres G, La Oreja de Van Gogh^cuerpo^pintores^cara, Duncan Dhu, Los Secretos, Héroes del Silencio
compositores|Compositores clásicos|2|mus|Mozart, Beethoven, Bach, Vivaldi, Chopin, Manuel de Falla^fiestas, Albéniz, Verdi, Chaikovski, Joaquín Rodrigo
musgeneros|Géneros musicales|1|mus|Rock, Jazz, Pop, Blues, Reguetón, Ópera, Copla, Rap, Heavy, Zarzuela
notas|Notas musicales|1|mus|Do, Re, Mi, Fa, Sol, La, Si
operas|Óperas y zarzuelas|3|mus|La verbena de la Paloma^nombres^costumbres, Aida, La traviata, Rigoletto, Doña Francisquita, Madama Butterfly, Tosca, Nabucco, La flauta mágica^instrumentos, La del manojo de rosas^flores^rosa
villancicos|Villancicos|2|cul|Campana sobre campana, Noche de paz^media, Los peces en el río, El tamborilero, Arre borriquito, Blanca Navidad~navidad, Mi burrito sabanero, Fum fum fum, Ya vienen los Reyes^ajedrez
# ---- deportes y juegos
deportes|Deportes|1|dep|Fútbol, Baloncesto, Tenis, Natación, Ciclismo, Balonmano, Golf, Atletismo, Voleibol, Pádel
futbol|Cosas del fútbol|1|dep|Portero~profesiones, Delantero, Penalti, Córner, Fuera de juego, Árbitro~profesiones, Tarjeta roja^colores, Larguero, Saque de banda, Prórroga
ajedrez|Ajedrez|2|dep|Rey, Reina, Torre, Alfil, Caballo, Peón^profesiones, Jaque mate^argentina, Enroque, Tablas, Gambito
baraja|Juegos de cartas|2|dep|Mus, Tute, Brisca, Chinchón, Póker, Solitario~joyas, Cinquillo, Escoba, Guiñote, Burro
mesa|Juegos de mesa|1|dep|Parchís, Oca~aves, Dominó, Damas, Trivial, Monopoly, Scrabble, Bingo, Cluedo, Ajedrez
patio|Juegos de patio|1|dep|Escondite, Rayuela, Comba, Canicas~redondas, Peonza, Pilla pilla, Tres en raya^estampados, Gallinita ciega, Chapas, Corro de la patata^ojos
atletismo|Pruebas de atletismo|2|dep|Maratón, Salto de longitud, Pértiga, Jabalina, Vallas, Relevos, Decatlón, Triple salto, Lanzamiento de peso^monedas, Martillo
gimnasia|Gimnasia|3|dep|Potro, Anillas, Barra fija, Paralelas, Barra de equilibrio, Aro~joyas, Mazas, Cinta, Pelota
equipos|Equipos de fútbol|2|dep|Real Madrid^monedas, Barcelona~ciudades, Atlético de Madrid, Sevilla, Betis, Valencia, Athletic, Real Sociedad^monedas, Celta, Deportivo
deportistas|Deportistas españoles|2|dep|Rafa Nadal, Fernando Alonso, Pau Gasol, Iker Casillas, Mireia Belmonte, Carolina Marín, Miguel Induráin, Seve Ballesteros, Arantxa Sánchez^apellidos, Marc Márquez
tenis|En el tenis|2|dep|Saque, Volea, Revés, Dejada, Raqueta, Red, Globo, Set, Drive, Resto
ciclismo|Ciclismo|3|dep|Pelotón, Maillot amarillo^colores^mar, Etapa, Puerto de montaña^paisaje, Contrarreloj, Gregario, Esprint, Escapada, Tour de Francia^europa, Avituallamiento
# ---- oficios
profesiones|Profesiones|1|ofi|Médico, Enfermera, Maestro, Bombero, Policía, Carpintero, Fontanero, Abogado, Cartero, Cocinero
artistas|Oficios artísticos|1|ofi|Pintor~pintores, Escultor, Bailarín, Actor, Músico, Fotógrafo, Arquitecto~arquitectos, Escritor, Cantante, Payaso
lugares|Lugares de trabajo|1|ofi|Hospital^hospital, Colegio, Oficina, Fábrica, Taller, Comisaría, Juzgado, Granja^granja, Farmacia, Ayuntamiento
antiguos|Oficios de antes|3|ofi|Herrero, Afilador, Sereno, Aguador, Lechero, Pregonero, Barquero, Tonelero, Molinero, Hojalatero
oficiosmar|Oficios del mar|2|ofi|Pescador, Marinero, Capitán, Buzo, Farero, Socorrista, Grumete, Estibador, Mariscador
cargos|Cargos y títulos|2|ofi|Presidente, Alcalde, Ministro, Duque, Conde, Marqués, Papa~verduras, Obispo, Embajador, Concejal
tiendas|Tiendas|1|ofi|Panadería, Carnicería, Pescadería, Ferretería, Librería, Frutería, Zapatería, Joyería, Mercería, Floristería
# ---- cuerpo y salud
cuerpo|Partes del cuerpo|1|cue|Cabeza, Brazo, Pierna, Rodilla, Codo, Hombro, Tobillo, Muñeca~juguetes, Cuello, Espalda
organos|Órganos del cuerpo|2|cue|Corazón, Pulmón, Hígado, Riñón, Estómago, Cerebro, Páncreas, Intestino, Bazo, Vejiga
cara|En la cara|1|cue|Ojo^ojos, Nariz, Boca, Ceja, Pestaña, Mejilla, Barbilla, Frente, Labio, Oreja
huesos|Huesos|3|cue|Fémur, Tibia, Peroné, Húmero, Radio, Cúbito, Clavícula, Rótula, Esternón, Costilla
botiquin|En el botiquín|1|cue|Tirita, Venda, Gasa, Algodón, Alcohol, Agua oxigenada, Termómetro, Esparadrapo, Tijeras, Yodo~elementos
enfermedades|Enfermedades comunes|1|cue|Gripe, Resfriado, Varicela, Sarampión, Anginas, Otitis, Bronquitis, Migraña, Alergia, Paperas
hospital|En el hospital|1|cue|Camilla~ruedas, Quirófano, Urgencias, Bisturí, Estetoscopio, Radiografía, Ambulancia~vehiculos, Jeringuilla, Escayola, Sala de espera
dentista|En el dentista|2|cue|Muela, Colmillo, Incisivo, Empaste, Ortodoncia, Caries, Encía, Sarro, Hilo dental^costura, Enjuague
emociones|Emociones|1|cue|Alegría, Tristeza, Miedo, Ira, Sorpresa, Asco, Nostalgia, Vergüenza, Envidia, Celos
# ---- ciencia y espacio
planetas|Planetas|1|cie|Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano, Neptuno
espacio|En el espacio|1|cie|Estrella, Cometa, Galaxia, Asteroide, Satélite, Agujero negro^colores, Nebulosa, Meteorito, Constelación, Sol
elementos|Elementos químicos|2|cie|Oxígeno, Hidrógeno, Carbono, Hierro, Oro, Plata, Cobre, Helio, Calcio, Sodio
figuras|Figuras geométricas|1|cie|Círculo, Triángulo~instrumentos, Cuadrado, Rectángulo, Rombo, Pentágono, Hexágono, Cubo, Esfera, Pirámide
cientificos|Científicos|2|cie|Einstein, Newton, Marie Curie, Darwin, Galileo, Ramón y Cajal, Pasteur, Edison, Tesla~coches, Arquímedes
informatica|Informática|1|cie|Ratón~mascotas, Teclado~teclas, Pantalla, Impresora, Contraseña, Correo electrónico, Wifi, Disco duro, Portátil~teclas, Memoria USB
unidades|Unidades de medida|2|cie|Metro, Litro, Kilo, Gramo, Segundo, Hora, Milla, Pulgada, Grado, Hectárea
monedas|Monedas del mundo|2|cie|Euro, Dólar, Peso, Libra~unidades, Yen, Rublo, Peseta, Franco, Real, Lira~instrumentos
# ---- arte
pintores|Pintores|1|arte|Velázquez, Goya, Picasso, Dalí, Miró, El Greco, Sorolla, Van Gogh, Monet, Frida Kahlo
cuadros|Cuadros famosos|2|arte|Las Meninas, La Gioconda, Guernica, El grito, La noche estrellada^media, Los girasoles^flores, El jardín de las delicias^jardin, La maja desnuda, El beso, Las hilanderas
estilos|Estilos artísticos|2|arte|Gótico, Románico, Barroco, Renacimiento, Cubismo, Impresionismo, Surrealismo, Modernismo, Mudéjar, Neoclásico
museos|Museos|2|arte|Prado, Louvre, Reina Sofía^ajedrez, Guggenheim, Thyssen, MoMA, Uffizi, Hermitage, British Museum, Rijksmuseum
iglesia|Partes de una iglesia|3|arte|Nave, Altar, Campanario, Cúpula, Retablo, Claustro, Ábside, Crucero, Pila bautismal, Sacristía
colores|Colores|1|arte|Rojo, Azul~azul, Verde, Amarillo, Negro, Blanco, Gris, Marrón, Morado, Beis
tecnicas|Técnicas de pintura|2|arte|Óleo, Acuarela, Fresco~frio, Témpera, Pastel~postres, Carboncillo, Grabado, Collage, Acrílico, Mosaico
arquitectos|Arquitectos|3|arte|Gaudí, Calatrava, Le Corbusier, Rafael Moneo, Niemeyer, Frank Gehry, Norman Foster, Juan de Herrera^latinos, Zaha Hadid
# ---- transportes
vehiculos|Medios de transporte|1|trans|Coche, Autobús, Tren, Avión, Barco, Bicicleta, Moto, Metro, Tranvía, Taxi
barcos|Barcos|2|trans|Velero, Yate, Canoa, Kayak, Submarino, Transatlántico, Piragua, Galeón, Crucero, Carabela
coches|Marcas de coche|1|trans|Seat, Renault, Ford, Toyota, Mercedes, Volkswagen, Ferrari, Fiat, Peugeot, Citroën
trenes|Trenes|2|trans|AVE^aves, Talgo, Cercanías, Orient Express, Transcantábrico, Al Ándalus, Tren bala~ruedas, Mercancías, Alvia, Tren de vapor~ruedas
aeropuerto|En el aeropuerto|1|trans|Pasaporte, Maleta, Tarjeta de embarque, Pista, Terminal, Control de seguridad, Facturación, Puerta de embarque, Equipaje de mano, Duty free
partescoche|Partes del coche|2|trans|Volante, Freno, Embrague, Maletero, Capó, Retrovisor, Parabrisas, Batería, Rueda, Intermitente
carretera|En la carretera|1|trans|Peaje, Rotonda, Gasolinera, Semáforo, Paso de cebra^sabana, Arcén, Señal de stop, Atasco, Autopista, Radar
# ---- ocio y viajes
playa|Un día de playa|1|ocio|Sombrilla, Toalla, Bañador, Chanclas, Castillo de arena^medieval, Crema solar, Cubo y pala^limpieza^figuras, Nevera portátil^electro^informatica, Flotador, Gafas de bucear^bolso
camping|De acampada|1|ocio|Tienda de campaña^tiendas, Saco de dormir^dormir, Linterna, Hornillo, Brújula, Cantimplora, Navaja~armas, Mochila, Esterilla, Farolillo
feria|La feria|1|ocio|Noria, Tómbola, Algodón de azúcar^tejidos^botiquin^arabe, Coches de choque^vehiculos~ruedas, Tiovivo, Churrería, Montaña rusa^paisaje, Caseta, Casa del terror^generos, Tiro al blanco^colores
aficiones|Aficiones|1|ocio|Ganchillo, Punto de cruz, Jardinería, Senderismo~deportes, Fotografía, Yoga~deportes, Pilates~deportes, Bricolaje, Sudokus, Crucigramas
hotel|En el hotel|2|ocio|Recepción, Habitación doble, Botones, Minibar, Llave, Pensión completa^media, Conserje, Servicio de habitaciones, Media pensión~media, Reserva
# ---- cultura de España y Latinoamérica
fiestas|Fiestas populares|1|cul|San Fermín, Fallas, Semana Santa, Feria de Abril^estaciones, La Tomatina, Carnaval, Moros y Cristianos, Día de Muertos, Inti Raymi, Nochevieja
navidad|Navidad|1|cul|Belén~nombres, Villancico~villancicos, Árbol^arboles~arboles, Espumillón, Lotería, Uvas, Reyes Magos^ajedrez, Nochebuena, Zambomba~instrumentos, Cabalgata
madrid|Rincones de Madrid|2|cul|Puerta del Sol^notas^espacio, Plaza Mayor, Retiro, Gran Vía, Cibeles, Prado, Rastro, Puerta de Alcalá, Bernabéu, Lavapiés
barcelona|Rincones de Barcelona|2|cul|Sagrada Familia, Park Güell, Las Ramblas, Barceloneta, Montjuïc, Tibidabo, Camp Nou, Casa Batlló, La Pedrera, Barrio Gótico^estilos
mexico|Cosas de México|2|cul|Mariachi~musgeneros, Tequila, Piñata, Lucha libre~deportes, Frida Kahlo, Teotihuacán, Chichén Itzá, Charro, Guacamole, Tortilla de maíz~latam
argentina|Cosas de Argentina|2|cul|Tango~musgeneros, Mate~infusiones, Gaucho, Asado, Dulce de leche~postres, Pampa, Patagonia, Bandoneón~instrumentos, Alfajor~navidulce, Che
nombres|Nombres de mujer|1|cul|Carmen, María, Lucía, Pilar, Dolores, Mercedes, Teresa, Ana, Laura, Elena
apellidos|Apellidos frecuentes|2|cul|García, Fernández, González, Rodríguez, López, Martínez, Sánchez, Pérez, Gómez, Martín
supersticiones|Supersticiones|2|cul|Martes y trece^mitologia^planetas, Gato negro^mascotas^colores^pez, Romper un espejo^bano, Pasar bajo una escalera, Tocar madera, Trébol de cuatro hojas, Cruzar los dedos, Derramar la sal^rosa, Herradura
zodiaco|Signos del zodiaco|1|cul|Aries, Tauro, Géminis, Cáncer~enfermedades, Libra, Escorpio, Sagitario, Capricornio, Acuario, Piscis
costumbres|Costumbres españolas|2|cul|Siesta, Sobremesa, Tapeo^tapas, Verbena, Paseo, Romería, Tertulia, Vermú, Puente, Botijo
# ---- expresiones (todas las de una categoría quieren decir lo mismo)
enfadado|Estar enfadado|2|exp|Echar chispas, Subirse por las paredes, Estar que trina, Perder los estribos, Montar en cólera, Echar humo, Ponerse hecho una fiera, Cruzársele los cables
loco|Estar loco|2|exp|Faltarle un tornillo, Estar como una cabra^granja, Estar mal de la azotea, Írsele la olla^cocina, Estar como una regadera^jardin, Perder la chaveta, Estar como un cencerro, Tener pájaros en la cabeza^aves^cuerpo
facil|Ser muy fácil|2|exp|Pan comido^panes, Coser y cantar^costura, Está chupado, Un juego de niños, Está tirado, Sin despeinarse^peinados, Con los ojos cerrados^cara
dormir|Dormir|2|exp|Echar una cabezadita, Planchar la oreja^electro^cara, Dormir como un tronco, Caer rendido, Echar la siesta~costumbres, Quedarse frito, Dormir a pierna suelta^cuerpo, No pegar ojo^cara
rico|Tener mucho dinero|2|exp|Estar forrado, Nadar en la abundancia, Montado en el dólar^monedas, Tener el riñón cubierto^organos, Vivir a cuerpo de rey^ajedrez, Tener posibles
nervioso|Estar nervioso|2|exp|Estar como un flan^postres, Tener los nervios de punta, Comerse las uñas, Estar en ascuas, Mariposas en el estómago^insectos^organos^alas, Con el alma en vilo, Estar de los nervios, El corazón en un puño^organos^deoro
callar|Guardar silencio|2|exp|Punto en boca^cara, Ser una tumba, Cerrar el pico^panes, Morderse la lengua, No decir ni mu, Callar como un muerto, Hacer mutis
tacano|Ser tacaño|3|exp|Ser un agarrado, Ser de la virgen del puño, Ser un rata, Más agarrado que un chotis^bailes, Ser un roñoso, No dar ni la hora^unidades^media, Ser un rácano
contento|Estar contento|2|exp|Como unas castañuelas^instrumentos, En el séptimo cielo^azul, Dar saltos de alegría^emociones, No caber en sí de gozo, Estar como unas pascuas, Estar en la gloria, Sonreír de oreja a oreja^cara
distraido|Estar distraído|2|exp|Estar en las nubes^tiempo, Estar en Babia, Estar en la luna^espacio^pez^media, Pensar en las musarañas, Estar empanado, Estar a por uvas^frutas^navidad, Mirar las moscas^insectos
trabajar|Trabajar mucho|2|exp|Sudar la gota gorda, Dejarse la piel, Trabajar como un burro^granja^baraja, Echar horas^unidades^media, Partirse el lomo^libro^carnes, Darlo todo, Arrimar el hombro^cuerpo
hablar|Hablar mucho|2|exp|Hablar por los codos^cuerpo, Ser un loro^selva, Ser un charlatán, Tener mucha labia, Darle a la lengua, Hablar más que siete, Ser una cotorra
llover|Llover mucho|3|exp|Llover a cántaros^tiempo, Caer chuzos de punta, Llover a mares^mares, Diluviar, Calado hasta los huesos^huesos, Caer el diluvio, Llover a mantas^dormitorio
sorpresa|Quedarse sorprendido|2|exp|Quedarse de piedra, Quedarse a cuadros^estampados, Quedarse boquiabierto, No dar crédito, Quedarse helado^frio, Caerse de espaldas^cuerpo, Con la boca abierta^cara
# ---- palabras que van con… y cosas que tienen…
pez|Pez…|2|va|Espada, Martillo, Globo, Gordo, Payaso, Luna, Sierra, Volador, Gato, León
deoro|… de oro|2|va|Bodas, Siglo, Balón, Corazón, Fiebre, Regla, Edad, Lingote, Bota, Medalla
media|Media…|2|va|Naranja~frutas~colores, Luna, Noche, Vuelta, Hora, Pensión, Maratón, Melena, Verdad, Docena
azul|… azul|3|va|Sangre, Príncipe, Cielo, Ballena, Pescado^pescados, Costa, Zona
rosa|… rosa|3|va|Novela, Prensa, Pantera, Salsa~salsas, Oro, Pimienta, Sal
mar|Esconden «mar»|2|va|Marido, Marea, Amarillo, Marfil, Mármol, Armario, Marmota, Calamar, Margarita, Martes|mar
pan|Esconden «pan»|2|va|Panal, Pantalón, Panda, Campana~instrumentos, Panera, Pandereta~instrumentos, Empanada, Pantano, Panamá, Panorama|pan
oso|Esconden «oso»|3|va|Hermoso, Coloso, Perezoso, Famoso, Precioso, Sabroso, Tramposo, Mimoso|oso
sol|Esconden «sol»|2|va|Girasol, Soldado, Parasol, Solsticio, Insolación, Soledad, Consola, Solomillo, Soltero|sol
agujas|Tienen agujas|2|nat|Reloj, Pino, Erizo, Jeringuilla, Cactus, Puercoespín, Brújula, Abeto, Acerico
alas|Tienen alas|1|ani|Avión, Ángel~pez, Mariposa, Murciélago, Libélula, Hada, Pegaso, Cupido, Dragón, Abeja
pican|Cosas que pican|1|va|Guindilla, Mosquito, Ortiga, Pimienta, Avispa, Jersey de lana~prendas^tejidos, Medusa, Wasabi, Tabasco, Pulga
ruedas|Llevan ruedas|1|trans|Bicicleta, Patinete, Carrito de la compra, Silla de ruedas^vinos^inventos^partescoche^redondas, Monopatín, Carretilla, Tren~trenes, Coche, Maleta, Cochecito de bebé
dientes|Tienen dientes y no muerden|3|va|Peine, Sierra~montanas, Cremallera, Engranaje, Serrucho, Ajo, Rastrillo, Sello
ojos|Tienen ojos y no ven|3|va|Patata~verduras, Aguja, Huracán, Cerradura, Queso gruyer~quesos, Puente
redondas|Cosas redondas|1|cie|Pelota, Rueda, Moneda, Pizza, Botón, Luna llena^espacio^pez^media, Anillo, Globo terráqueo^tenis^pez, Diana, Plato
teclas|Tienen teclas|2|va|Piano, Ordenador, Calculadora, Acordeón, Máquina de escribir, Mando a distancia, Teléfono, Órgano~organos~instrumentos, Cajero automático
# ---- lengua
arabe|Palabras de origen árabe|3|leng|Aceite, Almohada, Azúcar, Alcalde, Ojalá, Albóndiga, Azulejo, Alfombra, Aceituna, Almacén|^a[lzc]
bonito|Sinónimos de bonito|2|leng|Bello, Precioso, Hermoso, Lindo, Guapo, Mono, Majo, Atractivo, Encantador, Primoroso
vivienda|Sinónimos de casa|2|leng|Hogar, Vivienda, Morada, Domicilio, Residencia, Mansión, Chalé, Piso, Choza, Cabaña
saludos|Saludos y despedidas|1|leng|Hola, Buenos días, Adiós, Hasta luego, Buenas noches^media, Hasta mañana, Qué tal, Chao, Bienvenido, Hasta pronto
onomatopeyas|Onomatopeyas|2|leng|Guau~sonidos, Miau~sonidos, Muu~sonidos, Tictac, Achís, Ding dong, Zas, Glup, Ring, Cri cri~sonidos
ingles|Palabras que vienen del inglés|2|leng|Sándwich, Bistec, Champú, Líder, Esmoquin, Cóctel~cocteles, Récord, Váter, Túnel, Suéter
enie|Palabras con eñe|1|leng|Año, Niño, Sueño, Montaña, España, Señora, Uña, Muñeca, Leña, Pañuelo|ñ
`;
if (typeof module !== 'undefined') module.exports = PALABRAS;
