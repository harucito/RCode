fn contar(nombre: &str) -> usize {
    nombre.chars().count()
}

pub fn ficha() -> String {
    let nombre = String::from("Ada");
    let letras = contar(&nombre);
    format!("{nombre} tiene {letras} letras")
}
