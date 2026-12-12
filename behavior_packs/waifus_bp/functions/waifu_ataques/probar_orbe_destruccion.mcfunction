# Prueba del ataque "Esfera Destructora" (Orbe de Destrucción). Mira hacia donde quieres ver el efecto.
playsound mob.evocation_illager.prepare_attack @s
playsound mob.wither.shoot @s
playsound random.explode @s
particle waifu:orbe_destruccion_carga ^-0.35 ^0.75 ^0.6
particle waifu:orbe_destruccion_esfera ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dEsfera Destructora §7(Orbe de Destrucción)"}]}
