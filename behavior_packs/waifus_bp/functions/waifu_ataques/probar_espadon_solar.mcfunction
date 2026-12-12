# Prueba del ataque "Ola Solar" (Espadón Solar). Mira hacia donde quieres ver el efecto.
playsound fire.ignite @s
playsound mob.ghast.fireball @s
playsound random.explode @s
particle waifu:espadon_solar_llamas ^-0.35 ^0.75 ^0.6
particle waifu:espadon_solar_ola ^ ^0.1 ^1.5
particle waifu:espadon_solar_llamas ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dOla Solar §7(Espadón Solar)"}]}
