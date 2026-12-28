import ContactBand from './ContactBand';

function About() {
  return (
    <>
      <section className="section">
        <div className="container columns">
          <div>
            <h2>Our Firm</h2>
            <p>
              Glendale Analytics, LLC provides data analysis and expert support
              for legal disputes, with a focus on employment litigation. Most of
              our work involves payroll and timekeeping records that are too
              large or too inconsistent to review by hand.
            </p>
            <p>
              We have extensive experience with California wage and hour law, and
              we accept plaintiff, defense, and neutral engagements nationwide.
            </p>
          </div>
          <div>
            <h2>Our Analysts</h2>
            <p>
              Our analysts have backgrounds in data management, statistics,
              finance, and litigation support. Our leadership has extensive
              experience using payroll and timekeeping data to quantify damages
              and evaluate exposure.
            </p>
            <p>
              Our reports have been used in mediations, settlements, and court
              proceedings.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container columns">
          <h2>Working With Us</h2>
          <p className="lede">
            Counsel often receives records shortly before mediation, class
            certification, or trial. We schedule our work around those dates and
            document how the data was prepared and validated.
          </p>
        </div>
      </section>
      <ContactBand
        title="Contact Us About a Matter"
        text="We respond quickly, often the same day."
      />
    </>
  );
}

export default About;
