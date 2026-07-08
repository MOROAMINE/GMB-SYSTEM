import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Vérifier les champs
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email et mot de passe sont obligatoires." },
        { status: 400 }
      );
    }

    // Chercher la personne
    const personne = await prisma.personne.findUnique({
      where: {
        email,
      },
    });

    if (!personne) {
      return NextResponse.json(
        { message: "Email introuvable." },
        { status: 404 }
      );
    }

    // Vérifier le mot de passe
    const isValid = await bcrypt.compare(password, personne.password);

    if (!isValid) {
      return NextResponse.json(
        { message: "Mot de passe incorrect." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Connexion réussie",
      personne: {
        id: personne.idPersonne,
        nom: personne.nom,
        prenom: personne.prenom,
        email: personne.email,
      },
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Erreur serveur." },
      { status: 500 }
    );
  }
}