# Platillos y precios del menu impreso. Edita aqui y vuelve a generar.
def grupo(titulo, rows, nota=''):
    return (titulo, rows, nota)

menu = [
 ('desayunos','Desayunos',[
  grupo('', [('Coctel de frutas',69,'Con granola, yogurt, miel o maple al gusto'),('Hot cakes, 3 piezas',95,'Con frutos rojos y mermelada'),('Chilaquiles',95,'Rojos o verdes, con pollo o huevo, aguacate, crema, queso y cilantro'),('Chilaquiles ejecutivos',135,'Con arrachera o milanesa de pollo o res'),('Huevos al gusto',98,'A la mexicana, con jamón, al albañil, con tocino, divorciados, revueltos o estrellados, con frijoles y totopos'),('Enchiladas Bambú',125,'Orden de enchiladas con huevos al gusto'),('Cereal con leche',38)], 'Todos los desayunos incluyen refil de café.'),
  grupo('', [('Enchiladas',95,'Rojas o verdes, con pollo o huevo'),('Enchiladas ejecutivas',135,'Con arrachera o milanesa de pollo o res'),('Molletes, 3 piezas',135,'Pan artesanal con arrachera, chistorra, chorizo o mixtos'),('Omelette clásico',95,'Jamón y queso, con frijoles y totopos'),('Omelette fit',105,'Espinaca o champiñón con queso'),('Club sándwich',120,'Pollo o jamón de pavo en pan artesanal, con papas')])]),
 ('entradas','Entradas y pastas',[
  grupo('Para empezar', [('Guacamole 250 g',75,'Picoso o no picoso'),('Papas a la francesa',50),('Queso fundido natural',105),('Queso fundido preparado',135,'Con chorizo argentino, camarón o chistorra'),('Tostada de camarón',85,'Por pieza'),('Tostada de pulpo',90,'Por pieza'),('Tostada de ceviche',75,'Por pieza'),('Tacos gobernador estilo Nayarit',145,'Con camarón, orden de 3'),('Tacos de pulpo',160,'Orden de 3'),('Tacos de pescado',145,'Orden de 2 con guarniciones')]),
  grupo('Pastas, sopas y caldos', [('Pasta Alfredo',125,'Fettuccine, champiñón, jamón y parmesano'),('Fettuccine Bambú',125,'Camarón, jitomate cherry, parmesano y salsa de poblano'),('Spaghetti a la marinara',125,'Con pollo a la plancha'),('Pasta penne',125,'Tocino, parmesano y salsa de champiñones'),('Sopa azteca',110,'Tortilla, crema, queso, aguacate y chicharrón'),('Crema Bambú',115,'Con pollo deshebrado y vegetales'),('Caldo de camarón',230),('Caldo de pescado',215),('Caldo de mariscos',250)])]),
 ('carnes','Carnes y mariscos',[
  grupo('Especialidades', [('Molcajete Bambú',350,'Arrachera, camarones empanizados, chistorra, cebollitas, aguacate, queso panela y salsa de chipotle'),('Piña rellena estilo Nayarit',350,'Mariscos en salsa diabla, gratinados con la mezcla de la casa'),('Trilogía del Bambú',345,'Costilla de cerdo, arrachera y pechuga, con guacamole y papas'),('Aguachile de rib eye',295,'Rib eye al grill en salsa de aguachile, pepino, cebolla morada y aguacate')]),
  grupo('Cortes y carnes', [('New York',300,'Al grill, con puré de papa y vegetales asados'),('Rib eye',310,'Al grill, con salsa de setas y encurtido de vegetales'),('T-Bone',315,'Con verduras al vapor y chiles toreados'),('Arrachera',280,'Con papas, nopales, chiles toreados y cebollitas'),('Plato huasteco',365,'Cecina, pollo, chorizo, enchiladas rojas y verdes, queso panela, frijoles y nopal')]),
  grupo('Mariscos', [('Salmón al gusto',280,'Con arroz y verduras al vapor'),('Filete de pescado al gusto',235,'Con arroz y ensalada'),('Mojarra al gusto',250,'Con arroz y papas cambray'),('Camarones al gusto',269,'Mantequilla, mojo de ajo, ajillo, diabla, chipotle, zarandeados o empanizados'),('Coctel de camarón',175)], 'Cualquier alimento en crudo es responsabilidad del comensal que lo solicite.')]),
 ('infantil','Infantil y postres',[
  grupo('Menú infantil', [('Filete empanizado',135),('Pechuga empanizada',135),('Nuggets de pollo',135),('Hamburguesa',145)], 'Con papas a la francesa, agua del día y helado de la casa.'),
  grupo('Postres', [('Flan napolitano',75),('Plátanos machos',69),('Rebanada de pastel',65),('Pastel helado',60),('Duraznos en almíbar',60),('Helado',90)])]),
 ('bebidas','Bebidas',[
  grupo('Frías y preparadas', [('Frappé',95,'Chocolate, mazapán, vainilla u Oreo'),('Licuado',75,'Fresa, chocolate, plátano o melón'),('Malteada',75,'Fresa, vainilla, chocolate o mazapán'),('Jugo de naranja chico',65),('Jugo de naranja grande',95),('Copa de limonada o naranjada',65),('Jarra de limonada 2 L',195),('Jarra de naranjada 2 L',196),('Granizado',85),('Chamoyada',85),('Soda italiana',75),('Rusa',70),('Mineral preparada',45)]),
  grupo('Refrescos y aguas', [('Agua del día 1 L',45),('Agua del día 2 L',75),('Refresco de sabor 355 ml',30),('Coca-Cola de vidrio',35),('Coca-Cola 600 ml',40),('Jugo del Valle',30),('Tuze Tea',27),('Agua Ciel 600 ml',25),('Agua mineral 355 ml',30),('Powerade',45),('Boing de vidrio',30)])]),
 ('bar','Coctelería y cerveza',[
  grupo('De la casa', [('Bambú & Beer',115),('Bambú Dance',145)]),
  grupo('Tequila', [('Charro negro',110),('Margarita',110),('Paloma',110),('Matador',110),('Tequila sunrise',110)]),
  grupo('Ron', [('Cuba libre',110),('Piña colada',120),('Mojito',75),('Daiquirí',110)]),
  grupo('Vodka', [('Desarmador',125),('Pantera rosa',110),('Lemon red',95),('Cosmopolitan',110)]),
  grupo('Mezcal y brandy', [('Vampiro',135),('Negroni',115),('París de noche',120),('Alexander',125),('Brandy en las rocas',110)]),
  grupo('Whisky y digestivos', [('Mint julep',135),('John Collins',135),('Whisky en las rocas',135),('Licor 43',90),('Baileys',99),('Kahlúa',85)]),
  grupo('Cerveza', [('Media natural',65),('Michelada 1/2',80),('Chelada 1/2',70),('Cubana 1/2',80),('Litro',110),('Michelada 1 L',120),('Camaronchela',180),('Cubeta de 6',300,'Corona, Modelo, Victoria, XX, Indio o Tecate')])]),
]
