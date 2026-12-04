from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Review


@receiver([post_save, post_delete], sender=Review)
def update_master_rating(sender, instance, **kwargs):
    instance.booking.master.recalculate_rating()
