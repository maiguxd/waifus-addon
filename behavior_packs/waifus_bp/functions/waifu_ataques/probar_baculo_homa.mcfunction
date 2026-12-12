# Prueba del ataque "Danza de Llamas" (Báculo de Homa). Mira hacia donde quieres ver el efecto.
playsound fire.ignite @s
playsound mob.blaze.shoot @s
particle waifu:baculo_homa_mariposas ^-0.35 ^0.75 ^0.6
particle waifu:baculo_homa_llamas ^ ^0.9 ^1.5
particle waifu:baculo_homa_mariposas ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dDanza de Llamas §7(Báculo de Homa)"}]}
