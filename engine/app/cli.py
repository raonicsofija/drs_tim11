"""Komande: ``flask create-admin`` i ``flask seed`` (podaci za testiranje)."""

from datetime import date

import click
from flask import Flask

from .extensions import db
from .models import (
    Comment,
    Difficulty,
    Favorite,
    Gender,
    Rating,
    Role,
    RoleRequest,
    Trail,
    TrailStep,
    User,
)

SEED_PASSWORD = "lozinka123"


def _user(email: str, first: str, last: str, role: Role, password: str = SEED_PASSWORD) -> User:
    user = User(
        first_name=first,
        last_name=last,
        email=email,
        birth_date=date(1995, 5, 17),
        gender=Gender.MALE,
        country="Srbija",
        street="Bulevar oslobodjenja",
        street_number="10",
        role=role,
    )
    user.set_password(password)
    return user


SEED_TRAILS = [
    dict(
        name="Stara planina – uspon na Midzor sa Babinog zuba",
        mountain_range="Stara planina",
        trail_type="summit",
        length_km=14.5,
        elevation_gain_m=750,
        highest_point_m=2169,
        peak_lat=43.3961,
        peak_lon=22.6772,
        recommended_season="Jun – septembar",
        recommended_start_time="Rano jutro (7–8h)",
        estimated_duration_min=360,
        difficulty=Difficulty.MEDIUM,
        recommended_group_size=6,
        equipment="Planinarske cipele, vetrovka, 2 l vode, stapovi",
        is_marked=True,
        has_water_source=True,
        has_mountain_hut=True,
        steps=[
            "Od hotela Babin zub markiranom stazom ka Zarkovom vrhu.",
            "Grebenom preko Koprena do sedla ispod Midzora.",
            "Strmi zavrsni uspon na vrh Midzor (2169 m).",
            "Povratak istom stazom.",
        ],
    ),
    dict(
        name="Kopaonik – Pancicev vrh od Suvog rudista",
        mountain_range="Kopaonik",
        trail_type="summit",
        length_km=6.0,
        elevation_gain_m=280,
        highest_point_m=2017,
        peak_lat=43.2742,
        peak_lon=20.8244,
        recommended_season="Maj – oktobar",
        recommended_start_time="Pre podne",
        estimated_duration_min=150,
        difficulty=Difficulty.EASY,
        recommended_group_size=10,
        equipment="Patike za planinarenje, kapa, krema za suncanje",
        is_marked=True,
        kid_friendly=True,
        pets_allowed=True,
        steps=[
            "Polazak sa Suvog rudista prema Mramornom potoku.",
            "Blagi uspon sirokom stazom do Pancicevog vrha.",
            "Obilazak mauzoleja Josifa Pancica i povratak.",
        ],
    ),
    dict(
        name="Zlatibor – kruzna staza preko Tornika",
        mountain_range="Zlatibor",
        trail_type="circular",
        length_km=11.2,
        elevation_gain_m=420,
        highest_point_m=1496,
        peak_lat=43.6461,
        peak_lon=19.6703,
        recommended_season="Tokom cele godine",
        recommended_start_time="Do 10h",
        estimated_duration_min=240,
        difficulty=Difficulty.MEDIUM,
        recommended_group_size=8,
        equipment="Planinarske cipele, ranac sa hranom i vodom",
        is_marked=True,
        has_water_source=True,
        kid_friendly=True,
        pets_allowed=True,
        steps=[
            "Polazak od jezera Ribnica.",
            "Sumskim putem do ski-centra Tornik.",
            "Uspon na vrh Tornik (1496 m).",
            "Povratak kruznom stazom preko Ribnickih livada.",
        ],
    ),
    dict(
        name="Tara – vidikovac Banjska stena",
        mountain_range="Tara",
        trail_type="one_way",
        length_km=4.5,
        elevation_gain_m=150,
        highest_point_m=1065,
        peak_lat=43.9603,
        peak_lon=19.3708,
        recommended_season="April – novembar",
        recommended_start_time="Popodne, zbog zalaska sunca",
        estimated_duration_min=100,
        difficulty=Difficulty.EASY,
        recommended_group_size=12,
        equipment="Udobna obuca, fotoaparat",
        is_marked=True,
        kid_friendly=True,
        steps=[
            "Od Mitrovca sumskim putem ka Banjskoj steni.",
            "Vidikovac nad kanjonom Drine i jezerom Perucac.",
        ],
    ),
]


def register_cli(app: Flask) -> None:
    @app.cli.command("create-admin")
    @click.option("--email", required=True)
    @click.option("--password", required=True)
    @click.option("--first-name", default="Admin")
    @click.option("--last-name", default="Admin")
    def create_admin(email: str, password: str, first_name: str, last_name: str) -> None:
        """Pravi administratorski nalog."""
        email = email.strip().lower()
        if db.session.scalar(db.select(User.id).filter_by(email=email)) is not None:
            raise click.ClickException("Korisnik sa tim imejlom vec postoji.")
        db.session.add(_user(email, first_name, last_name, Role.ADMIN, password))
        db.session.commit()
        click.echo(f"Administrator {email} je kreiran.")

    @app.cli.command("seed")
    def seed() -> None:
        """Puni bazu podacima za testiranje (preskace ako vec postoje)."""
        if db.session.scalar(db.select(User.id).filter_by(email="admin@staze.rs")) is not None:
            click.echo("Podaci vec postoje, preskacem.")
            return

        admin = _user("admin@staze.rs", "Ana", "Adminovic", Role.ADMIN)
        author = _user("autor@staze.rs", "Marko", "Markovic", Role.AUTHOR)
        author2 = _user("jelena@staze.rs", "Jelena", "Jovanovic", Role.AUTHOR)
        hiker = _user("planinar@staze.rs", "Petar", "Petrovic", Role.HIKER)
        applicant = _user("nikola@staze.rs", "Nikola", "Nikolic", Role.HIKER)
        db.session.add_all([admin, author, author2, hiker, applicant])
        db.session.flush()

        trails = []
        for i, data in enumerate(SEED_TRAILS):
            data = dict(data)
            steps = data.pop("steps")
            trail = Trail(author_id=(author if i % 2 == 0 else author2).id, **data)
            trail.steps = [TrailStep(position=n, description=s) for n, s in enumerate(steps, 1)]
            trails.append(trail)
        db.session.add_all(trails)
        db.session.flush()

        db.session.add_all(
            [
                Rating(user_id=hiker.id, trail_id=trails[0].id, value=5),
                Rating(user_id=author2.id, trail_id=trails[0].id, value=4),
                Rating(user_id=hiker.id, trail_id=trails[1].id, value=4),
                Rating(user_id=author.id, trail_id=trails[3].id, value=5),
                Favorite(user_id=hiker.id, trail_id=trails[0].id),
                Favorite(user_id=hiker.id, trail_id=trails[2].id),
                Comment(
                    user_id=hiker.id,
                    trail_id=trails[0].id,
                    title="Predivan pogled",
                    text="Staza je odlicno markirana, a pogled sa Midzora vredi svakog koraka.",
                ),
                RoleRequest(user_id=applicant.id),
            ]
        )
        db.session.commit()
        click.echo(
            "Kreirani nalozi (lozinka za sve: "
            f"{SEED_PASSWORD}): admin@staze.rs, autor@staze.rs, jelena@staze.rs, "
            "planinar@staze.rs, nikola@staze.rs (ima zahtev za autora)."
        )
