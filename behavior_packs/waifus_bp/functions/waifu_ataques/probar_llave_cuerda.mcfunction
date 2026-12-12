# Prueba del ataque "Golpe de Engranaje" (Llave de Cuerda Gigante). Mira hacia donde quieres ver el efecto.
playsound random.anvil_use @s
playsound random.click @s
particle waifu:llave_cuerda_engranajes ^ ^0.9 ^1.5
particle waifu:llave_cuerda_chispas ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dGolpe de Engranaje §7(Llave de Cuerda Gigante)"}]}
