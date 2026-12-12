# Prueba del ataque "Disparo Sombrío" (Pistola de Zafkiel). Mira hacia donde quieres ver el efecto.
playsound random.click @s
playsound firework.blast @s
particle waifu:pistola_zafkiel_reloj ^-0.35 ^0.75 ^0.6
particle waifu:pistola_zafkiel_disparo ^-0.35 ^0.75 ^0.6
particle waifu:pistola_zafkiel_disparo ^ ^0.9 ^1.5
particle waifu:pistola_zafkiel_disparo ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dDisparo Sombrío §7(Pistola de Zafkiel)"}]}
