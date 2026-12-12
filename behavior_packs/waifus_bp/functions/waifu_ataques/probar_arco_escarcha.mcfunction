# Prueba del ataque "Flecha de Escarcha" (Arco de Escarcha). Mira hacia donde quieres ver el efecto.
playsound random.bow @s
playsound random.glass @s
particle waifu:arco_escarcha_flecha ^-0.35 ^0.75 ^0.6
particle waifu:arco_escarcha_flecha ^ ^0.9 ^1.5
particle waifu:arco_escarcha_flecha ^ ^0.9 ^3
particle waifu:arco_escarcha_fragmentos ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dFlecha de Escarcha §7(Arco de Escarcha)"}]}
