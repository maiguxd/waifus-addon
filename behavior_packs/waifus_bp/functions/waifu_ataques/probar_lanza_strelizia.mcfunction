# Prueba del ataque "Embestida Carmesí" (Lanza Strelizia). Mira hacia donde quieres ver el efecto.
playsound item.trident.throw @s
playsound item.trident.hit @s
particle waifu:lanza_strelizia_estela ^-0.35 ^0.75 ^0.6
particle waifu:lanza_strelizia_estela ^ ^0.9 ^1.5
particle waifu:lanza_strelizia_estela ^ ^0.9 ^3
particle waifu:lanza_strelizia_impacto ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dEmbestida Carmesí §7(Lanza Strelizia)"}]}
