
import people from "../../data/people";
import PersonCard from "./PersonCard";

export default function PeopleGrid() {
    return (
        <section className="people-grid" aria-label="Team members">
            <div className="row g-4">
                {people.map((person) => (
                    <div className="col-sm-6 col-md-4 col-lg-3" key={person.id}>
                        <PersonCard person={person} />
                    </div>
                ))}
            </div>
        </section>
    );
}