# Waifus Add-On

Add-on para **Minecraft Bedrock** con 18 compañeras domables, cada una con sus propios poderes: Megumin, Raiden Shogun, Furina, Arlecchino, Citlali, Columbina, Ganyu, Hu Tao, Kurumi Tokisaki, Mavuika, Mona, Mualani, Power, Rias Gremory, Sandrone, Varesa, Yae Miko y Zero Two.

Página: https://maiguxd.github.io/waifus-addon/

## Licencia

© 2026 maiguxd (TikTok [@maigu.xd](https://www.tiktok.com/@maigu.xd)) — Todos los derechos reservados. Puedes usarlo gratis en tu juego, pero **no** redistribuirlo, venderlo ni publicarlo como propio. Si lo compartes, da crédito y enlaza la página oficial. Personajes de sus respectivos dueños; proyecto de fans sin fines de lucro. Ver [LICENSE](LICENSE).

## Descarga

Baja el archivo `.mcaddon` desde [Releases](../../releases/latest) y ábrelo con doble clic: Minecraft importa los dos paquetes solo.

- Versión: 3.10.13
- Requiere Minecraft Bedrock 1.21.90 o más nuevo
- No necesita experimentos

## Qué trae

- 18 waifus con kits de 4 a 7 habilidades, partículas y animaciones propias.
- Campamento: carpa, parrilla, platillos favoritos y hambre (solo da bonus).
- Duermen de noche: si las sientas, si te quedas quieto cerca o si duermes en una cama.
- Afecto en 5 niveles, abrazos, regalos y Anillo de Compromiso.
- Celos y parejas de mejores amigas.
- Pesca juntos: dales una caña, se sientan a pescar contigo, compiten y se persiguen de broma.
- Tiempo en familia: hijas (las casadas, menos Megumin y Kurumi), mesa, sillas, platos y Cama Waifu. Mamá cuida, carga y busca a sus hijas; juegan a las escondidas; de noche duermen abrazadas. Clic derecho a tu hija para cargarla.
- Contra el Wither: reciben la mitad de su daño, el efecto Wither les dura poco, saltan o le lanzan un rayo cuando vuela, y avisan cuando aparece. Contra jefes, las que atacan de lejos disparan desde 30 bloques.
- Accesorios 3D animados (alas de Rias, cuernos de Zero Two, etc.).

## Comandos para probar

```
/function waifu_ataques/probar_campamento
/function waifu_ataques/probar_dormir
/function waifu_ataques/probar_pesca
/function waifu_ataques/probar_familia
/scriptevent waifus:hija
/function waifu_ataques/probar_afecto
/scriptevent waifus:debug
```

## Estructura

- `behavior_packs/waifus_bp`: entidades, script (`scripts/main.js`), funciones.
- `resource_packs/waifus_rp`: modelos, texturas, animaciones, partículas.
- `tools/`: generadores (node) de entidades, modelos, partículas y accesorios.
- `web/`: página de presentación.

## Aviso

Proyecto hecho por fans, gratuito y sin fines de lucro. No está afiliado a Mojang, Microsoft, HoYoverse ni a ningún estudio de anime. Los personajes pertenecen a sus dueños.
