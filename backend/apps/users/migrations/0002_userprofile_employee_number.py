from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("users", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="userprofile",
            name="employee_number",
            field=models.CharField(
                "numero de empleado",
                blank=True,
                max_length=50,
                null=True,
                unique=True,
            ),
        ),
    ]
