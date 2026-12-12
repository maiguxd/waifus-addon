# Prueba del ataque "Tiro del Reloj" (Mosquete de Zafkiel). Mira hacia donde quieres ver el efecto.
playsound random.click @s
playsound firework.large_blast @s
particle waifu:mosquete_zafkiel_reloj ^ ^0.9 ^1.5
particle waifu:mosquete_zafkiel_disparo ^-0.35 ^0.75 ^0.6
particle waifu:mosquete_zafkiel_disparo ^ ^0.9 ^1.5
particle waifu:mosquete_zafkiel_disparo ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dTiro del Reloj §7(Mosquete de Zafkiel)"}]}
