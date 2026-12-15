package tn.agenceimmo.backend.model;

public final class Enums {
    private Enums() {}
    public enum Role { GERANT, EMPLOYE }
    public enum TypeOffre { VENTE, LOCATION }
    public enum TypeBien { APPARTEMENT, MAISON, VILLA, TERRAIN, LOCAL_COMMERCIAL }
    public enum StatutBien { DISPONIBLE, RESERVE, VENDU, LOUE }
    public enum StatutDemande { NOUVELLE, EN_COURS, TRAITEE }
    public enum TriBien { NOUVEAUTE, PRIX_ASC, PRIX_DESC, SURFACE_DESC }
}
