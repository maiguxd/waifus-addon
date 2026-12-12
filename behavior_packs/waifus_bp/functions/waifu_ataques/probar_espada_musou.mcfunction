# Prueba del ataque "Corte Relámpago" (Espada Musou). Mira hacia donde quieres ver el efecto.
playsound item.trident.throw @s
playsound ambient.weather.lightning.impact @s
playsound item.trident.throw @s
particle waifu:espada_musou_corte ^ ^0.9 ^1.5
particle waifu:espada_musou_rayos ^ ^0.9 ^1.5
particle waifu:espada_musou_rayos ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dCorte Relámpago §7(Espada Musou)"}]}
