# Prueba del ataque "Impacto Sangriento" (Martillo de Sangre). Mira hacia donde quieres ver el efecto.
playsound random.anvil_land @s
playsound mob.irongolem.hit @s
particle waifu:martillo_sangre_onda ^ ^0.1 ^1.5
particle waifu:martillo_sangre_salpicadura ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dImpacto Sangriento §7(Martillo de Sangre)"}]}
