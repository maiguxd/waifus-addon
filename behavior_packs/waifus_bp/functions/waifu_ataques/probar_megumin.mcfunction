# Muestra la EXPLOSIÓN de Megumin a 12 bloques delante de ti (sin daño). Mira hacia donde quieres verla.
playsound beacon.activate @s
particle waifu:megumin_circulo ^ ^0.1 ^12
particle waifu:megumin_circulo_alto ^ ^2.6 ^12
particle waifu:megumin_circulo_alto ^ ^5.1 ^12
particle waifu:megumin_pilar ^ ^ ^12
particle waifu:megumin_destello ^ ^1.5 ^12
particle waifu:megumin_bola ^ ^1.5 ^12
particle waifu:megumin_onda ^ ^0.3 ^12
particle waifu:megumin_humo_columna ^ ^ ^12
particle waifu:megumin_humo_hongo ^ ^8 ^12
playsound random.explode @s
camerashake add @s 0.8 1.4 positional
tellraw @s {"rawtext":[{"text":"§c§l¡EXPLOSIÓN! §r§7(prueba de efectos de Megumin)"}]}
