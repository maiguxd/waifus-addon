# Prueba del ataque "Golpe Explosivo" (Bastón de Archimaga). Mira hacia donde quieres ver el efecto.
playsound mob.blaze.shoot @s
playsound random.explode @s
particle waifu:baston_archimaga_carga ^-0.35 ^0.75 ^0.6
particle waifu:baston_archimaga_explosion ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dGolpe Explosivo §7(Bastón de Archimaga)"}]}
