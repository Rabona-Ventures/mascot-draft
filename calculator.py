factura = 300  # pago mensual de luz
anos = 10

ahorro = 0
for ano in range(anos):
    ahorro += factura * 12 * 0.20 * 1.04 ** ano  # 20% de ahorro, sube 4% cada año

print(round(ahorro))
