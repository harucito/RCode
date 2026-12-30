fn contar(nombre: String) -> usize {
    nombre.chars().count()
}

pub fn ficha() -> String {
    let nombre = String::from("Ada");
    let letras = contar(nombre);
    format!("{nombre} tiene {letras} letras")
}
