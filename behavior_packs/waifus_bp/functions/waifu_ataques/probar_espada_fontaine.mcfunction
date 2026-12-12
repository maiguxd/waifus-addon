# Prueba del ataque "Estocada de Marea" (Espada de Fontaine). Mira hacia donde quieres ver el efecto.
playsound item.trident.throw @s
playsound random.splash @s
particle waifu:espada_fontaine_chapoteo ^ ^0.9 ^1.5
particle waifu:espada_fontaine_gotas ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dEstocada de Marea §7(Espada de Fontaine)"}]}
